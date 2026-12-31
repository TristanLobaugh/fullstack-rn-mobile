import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  createProjectRequest,
  deleteProjectRequest,
  fetchProjectsRequest,
  updateProjectRequest,
} from "../api/projects";
import { useAuth } from "./AuthContext";
import type { Project, ProjectStatus } from "../types/project";

export interface NewProjectInput {
  title: string;
  room?: string;
  status: ProjectStatus;
  steps: { title: string }[];
  materials: { name: string; quantity: number; estimatedCost?: number }[];
}

export interface UpdateProjectInput {
  title?: string;
  room?: string;
  status?: ProjectStatus;
  steps?: Project["steps"];
  materials?: Project["materials"];
}

interface ProjectsContextValue {
  projects: Project[];
  isLoading: boolean;
  error: string | null;
  refreshProjects: () => Promise<void>;
  addProject: (input: NewProjectInput) => Promise<void>;
  toggleStep: (projectId: string, stepId: string) => Promise<void>;
  toggleMaterial: (projectId: string, materialId: string) => Promise<void>;
  updateProjectStatus: (
    projectId: string,
    status: ProjectStatus,
  ) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
}

const ProjectsContext = createContext<ProjectsContextValue | undefined>(
  undefined,
);

export const ProjectsProvider = ({ children }: { children: ReactNode }) => {
  const { token } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshProjects = useCallback(async () => {
    if (!token) {
      setProjects([]);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchProjectsRequest(token);
      setProjects(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projects");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);

  const addProject = async (input: NewProjectInput): Promise<void> => {
    if (!token) {
      throw new Error("You must be signed in to create a project");
    }
    const created = await createProjectRequest(token, input);
    setProjects((prev) => [created, ...prev]);
  };

  const toggleStep = async (
    projectId: string,
    stepId: string,
  ): Promise<void> => {
    if (!token) return;
    const current = projects.find((p) => p.id === projectId);
    if (!current) return;

    const updatedSteps = current.steps.map((s) =>
      s.id === stepId ? { ...s, completed: !s.completed } : s,
    );

    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, steps: updatedSteps } : p)),
    );

    try {
      const saved = await updateProjectRequest(token, projectId, {
        steps: updatedSteps,
      });
      setProjects((prev) => prev.map((p) => (p.id === projectId ? saved : p)));
    } catch (err) {
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? current : p)),
      );
      throw err;
    }
  };

  const toggleMaterial = async (
    projectId: string,
    materialId: string,
  ): Promise<void> => {
    if (!token) return;
    const current = projects.find((p) => p.id === projectId);
    if (!current) return;

    const updatedMaterials = current.materials.map((m) =>
      m.id === materialId ? { ...m, purchased: !m.purchased } : m,
    );

    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId ? { ...p, materials: updatedMaterials } : p,
      ),
    );

    try {
      const saved = await updateProjectRequest(token, projectId, {
        materials: updatedMaterials,
      });
      setProjects((prev) => prev.map((p) => (p.id === projectId ? saved : p)));
    } catch (err) {
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? current : p)),
      );
      throw err;
    }
  };

  const updateProjectStatus = async (
    projectId: string,
    status: ProjectStatus,
  ): Promise<void> => {
    if (!token) return;
    const current = projects.find((p) => p.id === projectId);
    if (!current) return;

    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, status } : p)),
    );

    try {
      const saved = await updateProjectRequest(token, projectId, { status });
      setProjects((prev) => prev.map((p) => (p.id === projectId ? saved : p)));
    } catch (err) {
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? current : p)),
      );
      throw err;
    }
  };

  const deleteProject = async (projectId: string): Promise<void> => {
    if (!token) return;
    await deleteProjectRequest(token, projectId);
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
  };

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        isLoading,
        error,
        refreshProjects,
        addProject,
        toggleStep,
        toggleMaterial,
        updateProjectStatus,
        deleteProject,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
};

export const useProjects = (): ProjectsContextValue => {
  const ctx = useContext(ProjectsContext);
  if (!ctx) {
    throw new Error("useProjects must be used within a ProjectsProvider");
  }
  return ctx;
};
