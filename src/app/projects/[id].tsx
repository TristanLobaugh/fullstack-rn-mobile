import { Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MOCK_PROJECTS } from "../../data/mockProjects";
import type { Project } from "../../types/project";

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const initialProject = MOCK_PROJECTS.find((p) => p.id === id);
  const [project, setProject] = useState<Project | undefined>(initialProject);

  if (!project) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>Project not found.</Text>
      </View>
    );
  }

  const toggleStep = (stepId: string) => {
    setProject((prev) =>
      prev
        ? {
            ...prev,
            steps: prev.steps.map((s) =>
              s.id === stepId ? { ...s, completed: !s.completed } : s,
            ),
          }
        : prev,
    );
  };

  const toggleMaterial = (materialId: string) => {
    setProject((prev) =>
      prev
        ? {
            ...prev,
            materials: prev.materials.map((m) =>
              m.id === materialId ? { ...m, purchased: !m.purchased } : m,
            ),
          }
        : prev,
    );
  };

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
          onPress={() => toggleStep(step.id)}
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
          onPress={() => toggleMaterial(item.id)}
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
}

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
