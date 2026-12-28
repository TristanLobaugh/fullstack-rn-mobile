import { FlatList, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { ProjectCard } from "../components/ProjectCard";
import { MOCK_PROJECTS } from "../data/mockProjects";

export default function IndexScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <FlatList
        data={MOCK_PROJECTS}
        keyExtractor={(item) => item.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <ProjectCard
            project={item}
            onPress={(project) =>
              router.push({
                pathname: "/projects/[id]",
                params: { id: project.id },
              })
            }
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  listContent: {
    padding: 16,
  },
});
