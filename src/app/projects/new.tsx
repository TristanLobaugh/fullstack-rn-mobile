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
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useProjects } from "../../context/ProjectsContext";
import type { ProjectStatus } from "../../types/project";

const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: "planned", label: "Planned" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

interface FormState {
  title: string;
  room: string;
  status: ProjectStatus;
  stepTitle: string;
  materialName: string;
  materialQty: string;
  materialCost: string;
}

const INITIAL_FORM: FormState = {
  title: "",
  room: "",
  status: "planned",
  stepTitle: "",
  materialName: "",
  materialQty: "1",
  materialCost: "",
};

const NewProjectScreen = () => {
  const router = useRouter();
  const { addProject } = useProjects();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const updateField = <K extends keyof FormState>(
    key: K,
    value: FormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleCreate = async () => {
    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setError("Project title is required.");
      return;
    }

    const parsedQty = Number(form.materialQty) || 1;
    const parsedCost = form.materialCost.trim()
      ? Number(form.materialCost)
      : undefined;

    if (parsedCost !== undefined && Number.isNaN(parsedCost)) {
      setError("Estimated cost must be a valid number.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await addProject({
        title: trimmedTitle,
        room: form.room.trim() || undefined,
        status: form.status,
        steps: form.stepTitle.trim() ? [{ title: form.stepTitle.trim() }] : [],
        materials: form.materialName.trim()
          ? [
              {
                name: form.materialName.trim(),
                quantity: parsedQty,
                estimatedCost: parsedCost,
              },
            ]
          : [],
      });
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create project");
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
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
      >
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Text style={styles.label}>Project Title *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Patio Pergola"
          value={form.title}
          onChangeText={(text) => updateField("title", text)}
        />

        <Text style={styles.label}>Room (Optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Backyard"
          value={form.room}
          onChangeText={(text) => updateField("room", text)}
        />

        <Text style={styles.label}>Status</Text>
        <View style={styles.statusRow}>
          {STATUS_OPTIONS.map((opt) => (
            <Pressable
              key={opt.value}
              onPress={() => updateField("status", opt.value)}
              style={[
                styles.statusPill,
                form.status === opt.value && styles.statusPillActive,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  form.status === opt.value && styles.statusTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>First Step (Optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Measure post locations"
          value={form.stepTitle}
          onChangeText={(text) => updateField("stepTitle", text)}
        />

        <Text style={styles.label}>First Material (Optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., 4x4 Cedar Posts"
          value={form.materialName}
          onChangeText={(text) => updateField("materialName", text)}
        />

        <View style={styles.rowInputs}>
          <TextInput
            style={[styles.input, styles.halfInput]}
            placeholder="Qty (1)"
            keyboardType="numeric"
            value={form.materialQty}
            onChangeText={(text) => updateField("materialQty", text)}
          />
          <TextInput
            style={[styles.input, styles.halfInput]}
            placeholder="Cost ($)"
            keyboardType="decimal-pad"
            value={form.materialCost}
            onChangeText={(text) => updateField("materialCost", text)}
          />
        </View>

        <Pressable
          onPress={handleCreate}
          disabled={submitting}
          style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>Create Project</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  content: { padding: 16, paddingBottom: 40 },
  errorText: {
    backgroundColor: "#FEE2E2",
    color: "#B91C1C",
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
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
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#0F172A",
  },
  statusRow: { flexDirection: "row", gap: 8 },
  statusPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
  },
  statusPillActive: {
    backgroundColor: "#1D4ED8",
    borderColor: "#1D4ED8",
  },
  statusText: { fontSize: 13, fontWeight: "600", color: "#334155" },
  statusTextActive: { color: "#FFFFFF" },
  rowInputs: { flexDirection: "row", gap: 10, marginTop: 10 },
  halfInput: { flex: 1 },
  submitBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 24,
  },
  submitText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});

export default NewProjectScreen;
