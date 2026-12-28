import { FlatList, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { ProjectCard } from "../components/ProjectCard";
import { useProjects } from "../context/ProjectsContext";

const IndexScreen = () => {
  const router = useRouter();
  const { projects } = useProjects();

  return (
    <View style={styles.container}>
      <FlatList
        data={projects}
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
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  listContent: {
    padding: 16,
  },
});

export default IndexScreen;
