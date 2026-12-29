import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Stack, useRouter } from "expo-router";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { ProjectsProvider } from "../context/ProjectsContext";

const RootNavigator = () => {
  const router = useRouter();
  const { token, isLoading, signOut } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#1D4ED8" />
      </View>
    );
  }

  return (
    <ProjectsProvider>
      <Stack>
        <Stack.Protected guard={!token}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
        </Stack.Protected>

        <Stack.Protected guard={Boolean(token)}>
          <Stack.Screen
            name="index"
            options={{
              title: "My Projects",
              headerLargeTitle: true,
              headerLeft: () => (
                <Pressable
                  onPress={signOut}
                  style={({ pressed }) => ({
                    paddingHorizontal: 14,
                    paddingVertical: 6,
                    opacity: pressed ? 0.6 : 1,
                  })}
                >
                  <Text
                    style={{
                      color: "#DC2626",
                      fontSize: 16,
                      fontWeight: "500",
                      textAlign: "center",
                    }}
                  >
                    Sign Out
                  </Text>
                </Pressable>
              ),
              headerRight: () => (
                <Pressable
                  onPress={() => router.push("/projects/new")}
                  style={({ pressed }) => ({
                    paddingHorizontal: 14,
                    paddingVertical: 6,
                    opacity: pressed ? 0.6 : 1,
                  })}
                >
                  <Text
                    style={{
                      color: "#1D4ED8",
                      fontSize: 16,
                      fontWeight: "600",
                      textAlign: "center",
                    }}
                  >
                    + New
                  </Text>
                </Pressable>
              ),
            }}
          />
          <Stack.Screen
            name="projects/[id]"
            options={{ title: "Project Details" }}
          />
          <Stack.Screen
            name="projects/new"
            options={{
              title: "New Project",
              presentation: "modal",
              headerLeft: () => (
                <Pressable
                  onPress={() => router.back()}
                  style={({ pressed }) => ({
                    paddingHorizontal: 14,
                    paddingVertical: 6,
                    opacity: pressed ? 0.6 : 1,
                  })}
                >
                  <Text
                    style={{
                      color: "#1D4ED8",
                      fontSize: 16,
                      fontWeight: "500",
                      textAlign: "center",
                    }}
                  >
                    Cancel
                  </Text>
                </Pressable>
              ),
            }}
          />
        </Stack.Protected>
      </Stack>
    </ProjectsProvider>
  );
};

const RootLayout = () => (
  <AuthProvider>
    <RootNavigator />
  </AuthProvider>
);

export default RootLayout;
