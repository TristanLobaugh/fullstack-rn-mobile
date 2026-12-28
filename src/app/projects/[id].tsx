import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { useProjects } from "../../context/ProjectsContext";

export const ProjectDetailScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { projects, toggleStep, toggleMaterial } = useProjects();
  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>Project not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Screen options={{ title: project.title }} />
      {project.room ? <Text style={styles.room}>{project.room}</Text> : null}

      <Text style={styles.sectionTitle}>Steps</Text>
      {project.steps.map((step) => (
        <Pressable
          key={step.id}
          onPress={() => toggleStep(project.id, step.id)}
          style={styles.row}
        >
          <Text style={[styles.rowText, step.completed && styles.doneText]}>
            {step.completed ? "☑" : "☐"} {step.title}
          </Text>
        </Pressable>
      ))}
      <Text style={styles.sectionTitle}>Materials</Text>
      {project.materials.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => toggleMaterial(project.id, item.id)}
          style={styles.row}
        >
          <Text style={[styles.rowText, item.purchased && styles.doneText]}>
            {item.purchased ? "☑" : "☐"} {item.name} (x{item.quantity})
            {item.estimatedCost !== undefined
              ? ` · $${item.estimatedCost}`
              : ""}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    padding: 16,
  },
  room: {
    fontSize: 15,
    color: "#475569",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 16,
    marginBottom: 8,
  },
  row: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  rowText: {
    fontSize: 15,
    color: "#0F172A",
  },
  doneText: {
    textDecorationLine: "line-through",
    color: "#94A3B8",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#64748B",
  },
});

export default ProjectDetailScreen;
