import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: "My Projects",
          headerLargeTitle: true,
        }}
      />
      <Stack.Screen
        name="projects/[id]"
        options={{
          title: "Project Details",
        }}
      />
    </Stack>
  );
}
