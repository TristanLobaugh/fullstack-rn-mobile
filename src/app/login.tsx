import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from "react-native";
import { useAuth } from "../context/AuthContext";

interface AuthFormState {
  name: string;
  email: string;
  password: string;
}

const INITIAL_FORM: AuthFormState = {
  name: "",
  email: "",
  password: "",
};

const LoginScreen = () => {
  const { signIn, signUp } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [form, setForm] = useState<AuthFormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateField = <K extends keyof AuthFormState>(
    key: K,
    value: AuthFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    const email = form.email.trim();
    const password = form.password;
    const name = form.name.trim();

    if (!email || !password || (isRegisterMode && !name)) {
      setError("Please fill in all required fields.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      if (isRegisterMode) {
        await signUp({ name, email, password });
      } else {
        await signIn({ email, password });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>
          {isRegisterMode ? "Create Account" : "Welcome Back"}
        </Text>
        <Text style={styles.subtitle}>
          {isRegisterMode
            ? "Sign up to save and track your home projects"
            : "Sign in to access your home projects"}
        </Text>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {isRegisterMode ? (
          <>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Tristan"
              autoCapitalize="words"
              value={form.name}
              onChangeText={(text) => updateField("name", text)}
            />
          </>
        ) : null}

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={form.email}
          onChangeText={(text) => updateField("email", text)}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          secureTextEntry
          value={form.password}
          onChangeText={(text) => updateField("password", text)}
        />

        <Pressable
          onPress={handleSubmit}
          disabled={submitting}
          style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>
              {isRegisterMode ? "Create Account" : "Sign In"}
            </Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => {
            setIsRegisterMode((prev) => !prev);
            setError(null);
          }}
          style={styles.toggleBtn}
        >
          <Text style={styles.toggleText}>
            {isRegisterMode
              ? "Already have an account? Sign In"
              : "Don't have an account? Create Account"}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  content: {
    padding: 24,
    paddingTop: 48,
    flexGrow: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: "#475569",
    marginBottom: 24,
  },
  errorText: {
    backgroundColor: "#FEE2E2",
    color: "#B91C1C",
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
    fontSize: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: "#0F172A",
  },
  submitBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 24,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
  toggleBtn: { marginTop: 20, alignItems: "center", padding: 8 },
  toggleText: { color: "#1D4ED8", fontSize: 15, fontWeight: "600" },
});

export default LoginScreen;
