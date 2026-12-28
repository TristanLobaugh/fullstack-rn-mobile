import { Pressable, Text } from "react-native";
import { Stack, useRouter } from "expo-router";
import { ProjectsProvider } from "../context/ProjectsContext";

const RootLayout = () => {
  const router = useRouter();

  return (
    <ProjectsProvider>
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            title: "My Projects",
            headerLargeTitle: true,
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
          options={{
            title: "Project Details",
          }}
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
      </Stack>
    </ProjectsProvider>
  );
};

export default RootLayout;
