import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useProjects } from "../../context/ProjectsContext";
import { STATUS_OPTIONS } from "../../types/project";

export const ProjectDetailScreen = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    projects,
    toggleStep,
    toggleMaterial,
    updateProjectStatus,
    deleteProject,
  } = useProjects();
  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>Project not found.</Text>
      </View>
    );
  }

  const confirmDelete = () => {
    Alert.alert(
      "Delete Project",
      `Are you sure you want to delete "${project.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteProject(project.id);
              router.back();
            } catch (err) {
              Alert.alert(
                "Error",
                err instanceof Error ? err.message : "Failed to delete project",
              );
            }
          },
        },
      ],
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
      <View style={styles.statusRow}>
        {STATUS_OPTIONS.map((opt) => (
          <Pressable
            key={opt.value}
            onPress={() => updateProjectStatus(project.id, opt.value)}
            style={[
              styles.statusPill,
              project.status === opt.value && styles.statusPillActive,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                project.status === opt.value && styles.statusTextActive,
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>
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
      <Pressable onPress={confirmDelete} style={styles.deleteBtn}>
        <Text style={styles.deleteText}>Delete Project</Text>
      </Pressable>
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
    paddingBottom: 40,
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
  statusRow: { flexDirection: "row", gap: 8, marginTop: 8, marginBottom: 4 },
  statusPill: {
    flex: 1,
    paddingVertical: 9,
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
  deleteBtn: {
    marginTop: 28,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FECACA",
    backgroundColor: "#FEF2F2",
    alignItems: "center",
  },
  deleteText: { color: "#DC2626", fontSize: 15, fontWeight: "700" },
});

export default ProjectDetailScreen;
