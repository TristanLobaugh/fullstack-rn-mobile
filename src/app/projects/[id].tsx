import { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useProjects } from "../../context/ProjectsContext";
import { STATUS_OPTIONS } from "../../types/project";

const INITIAL_MATERIAL = { name: "", quantity: "1", cost: "" };

export const ProjectDetailScreen = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    projects,
    addStep,
    addMaterial,
    deleteStep,
    deleteMaterial,
    updateMaterialCost,
    updateProjectDetails,
    toggleStep,
    toggleMaterial,
    updateProjectStatus,
    deleteProject,
  } = useProjects();
  const [newStepTitle, setNewStepTitle] = useState("");
  const [newMaterial, setNewMaterial] = useState(INITIAL_MATERIAL);
  const [editingCostId, setEditingCostId] = useState<string | null>(null);
  const [editingCostValue, setEditingCostValue] = useState("");
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [detailsForm, setDetailsForm] = useState({ title: "", room: "" });
  const [isSaving, setIsSaving] = useState(false);
  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>Project not found.</Text>
      </View>
    );
  }

  const handleAddStep = async () => {
    const title = newStepTitle.trim();
    if (!title || isSaving) return;
    setIsSaving(true);
    try {
      await addStep(project.id, { title });
      setNewStepTitle("");
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Failed to add step",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddMaterial = async () => {
    const name = newMaterial.name.trim();
    if (!name || isSaving) return;
    const quantity = Math.max(
      1,
      Number.parseInt(newMaterial.quantity, 10) || 1,
    );
    const parsedCost = Number.parseFloat(newMaterial.cost);
    setIsSaving(true);
    try {
      await addMaterial(project.id, {
        name,
        quantity,
        estimatedCost: Number.isNaN(parsedCost) ? undefined : parsedCost,
      });
      setNewMaterial(INITIAL_MATERIAL);
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Failed to add material",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const startEditingCost = (materialId: string, currentCost?: number) => {
    setEditingCostId(materialId);
    setEditingCostValue(currentCost !== undefined ? String(currentCost) : "");
  };

  const saveMaterialCost = async (materialId: string) => {
    if (isSaving) return;
    const parsed = Number.parseFloat(editingCostValue);
    const nextCost =
      editingCostValue.trim() === "" || Number.isNaN(parsed)
        ? undefined
        : parsed;
    setIsSaving(true);
    try {
      await updateMaterialCost(project.id, materialId, nextCost);
      setEditingCostId(null);
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Failed to update cost",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const startEditingDetails = () => {
    setDetailsForm({ title: project.title, room: project.room ?? "" });
    setIsEditingDetails(true);
  };

  const saveProjectDetails = async () => {
    const title = detailsForm.title.trim();
    if (!title || isSaving) return;
    setIsSaving(true);
    try {
      await updateProjectDetails(project.id, {
        title,
        room: detailsForm.room.trim() || undefined,
      });
      setIsEditingDetails(false);
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Failed to update project",
      );
    } finally {
      setIsSaving(false);
    }
  };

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
      {isEditingDetails ? (
        <View style={styles.editCard}>
          <TextInput
            style={styles.input}
            value={detailsForm.title}
            onChangeText={(title) =>
              setDetailsForm((prev) => ({ ...prev, title }))
            }
            placeholder="Project title"
            placeholderTextColor="#94A3B8"
          />
          <TextInput
            style={styles.input}
            value={detailsForm.room}
            onChangeText={(room) =>
              setDetailsForm((prev) => ({ ...prev, room }))
            }
            placeholder="Room (optional)"
            placeholderTextColor="#94A3B8"
          />
          <View style={styles.editActions}>
            <Pressable
              onPress={() => setIsEditingDetails(false)}
              style={styles.cancelBtn}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={saveProjectDetails}
              disabled={isSaving || !detailsForm.title.trim()}
              style={[
                styles.addBtn,
                (!detailsForm.title.trim() || isSaving) &&
                  styles.addBtnDisabled,
              ]}
            >
              <Text style={styles.addBtnText}>Save</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.headerRow}>
          <Text style={styles.room}>
            {project.room ? project.room : "No room assigned"}
          </Text>
          <Pressable onPress={startEditingDetails} hitSlop={8}>
            <Text style={styles.editLink}>Edit</Text>
          </Pressable>
        </View>
      )}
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
        <View key={step.id} style={styles.row}>
          <Pressable
            onPress={() => toggleStep(project.id, step.id)}
            style={styles.rowMain}
          >
            <Text style={[styles.rowText, step.completed && styles.doneText]}>
              {step.completed ? "☑" : "☐"} {step.title}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => deleteStep(project.id, step.id)}
            hitSlop={8}
            style={styles.removeBtn}
          >
            <Text style={styles.removeText}>✕</Text>
          </Pressable>
        </View>
      ))}
      <View style={styles.addRow}>
        <TextInput
          style={[styles.input, styles.flexInput]}
          placeholder="Add a step..."
          placeholderTextColor="#94A3B8"
          value={newStepTitle}
          onChangeText={setNewStepTitle}
          onSubmitEditing={handleAddStep}
          returnKeyType="done"
        />
        <Pressable
          onPress={handleAddStep}
          disabled={isSaving || !newStepTitle.trim()}
          style={[
            styles.addBtn,
            (!newStepTitle.trim() || isSaving) && styles.addBtnDisabled,
          ]}
        >
          <Text style={styles.addBtnText}>Add</Text>
        </Pressable>
      </View>
      <Text style={styles.sectionTitle}>Materials</Text>
      {project.materials.map((item) => (
        <View key={item.id} style={styles.row}>
          <Pressable
            onPress={() => toggleMaterial(project.id, item.id)}
            style={styles.rowMain}
          >
            <Text style={[styles.rowText, item.purchased && styles.doneText]}>
              {item.purchased ? "☑" : "☐"} {item.name} (x{item.quantity})
            </Text>
          </Pressable>
          {editingCostId === item.id ? (
            <TextInput
              style={styles.inlineCostInput}
              value={editingCostValue}
              onChangeText={setEditingCostValue}
              onBlur={() => saveMaterialCost(item.id)}
              onSubmitEditing={() => saveMaterialCost(item.id)}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor="#94A3B8"
              autoFocus
              selectTextOnFocus
            />
          ) : (
            <Pressable
              onPress={() => startEditingCost(item.id, item.estimatedCost)}
              hitSlop={6}
              style={styles.costPill}
            >
              <Text style={styles.costPillText}>
                {item.estimatedCost !== undefined
                  ? `$${item.estimatedCost}`
                  : "+ $"}
              </Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => deleteMaterial(project.id, item.id)}
            hitSlop={8}
            style={styles.removeBtn}
          >
            <Text style={styles.removeText}>✕</Text>
          </Pressable>
        </View>
      ))}
      <View style={styles.addRow}>
        <TextInput
          style={[styles.input, styles.flexInput]}
          placeholder="Material name"
          placeholderTextColor="#94A3B8"
          value={newMaterial.name}
          onChangeText={(name) => setNewMaterial((prev) => ({ ...prev, name }))}
        />
        <TextInput
          style={[styles.input, styles.qtyInput]}
          placeholder="Qty"
          placeholderTextColor="#94A3B8"
          keyboardType="number-pad"
          value={newMaterial.quantity}
          onChangeText={(quantity) =>
            setNewMaterial((prev) => ({ ...prev, quantity }))
          }
        />
        <TextInput
          style={[styles.input, styles.costInput]}
          placeholder="$ Cost"
          placeholderTextColor="#94A3B8"
          keyboardType="decimal-pad"
          value={newMaterial.cost}
          onChangeText={(cost) => setNewMaterial((prev) => ({ ...prev, cost }))}
        />
        <Pressable
          onPress={handleAddMaterial}
          disabled={isSaving || !newMaterial.name.trim()}
          style={[
            styles.addBtn,
            (!newMaterial.name.trim() || isSaving) && styles.addBtnDisabled,
          ]}
        >
          <Text style={styles.addBtnText}>Add</Text>
        </Pressable>
      </View>
      {project.materials.some((m) => m.estimatedCost !== undefined) ? (
        <View style={styles.costSummary}>
          <Text style={styles.costSummaryLabel}>Estimated Total</Text>
          <Text style={styles.costSummaryValue}>
            $
            {project.materials
              .reduce((sum, m) => sum + (m.estimatedCost ?? 0) * m.quantity, 0)
              .toFixed(2)}
          </Text>
        </View>
      ) : null}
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
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  editLink: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1D4ED8",
  },
  editCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 12,
    gap: 8,
    marginBottom: 8,
  },
  editActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 16,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  rowMain: {
    flex: 1,
    paddingRight: 8,
  },
  removeBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  removeText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#94A3B8",
  },
  costPill: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
  },
  costPillText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
  },
  inlineCostInput: {
    width: 68,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#1D4ED8",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 13,
    fontWeight: "600",
    color: "#0F172A",
    textAlign: "right",
    marginRight: 8,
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
  addRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
    marginBottom: 8,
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
  flexInput: { flex: 1 },
  qtyInput: { width: 52, textAlign: "center" },
  costInput: { width: 72, textAlign: "center" },
  addBtn: {
    backgroundColor: "#1D4ED8",
    borderRadius: 10,
    paddingHorizontal: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  addBtnDisabled: { backgroundColor: "#94A3B8" },
  addBtnText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  costSummary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 10,
    padding: 14,
    marginTop: 4,
  },
  costSummaryLabel: { fontSize: 15, fontWeight: "600", color: "#1E3A8A" },
  costSummaryValue: { fontSize: 17, fontWeight: "700", color: "#1D4ED8" },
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
