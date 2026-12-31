import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { createProjectRequest, fetchProjectsRequest } from "../api/projects";
import { useAuth } from "./AuthContext";
import type { Project, ProjectStatus } from "../types/project";

export interface NewProjectInput {
  title: string;
  room?: string;
  status: ProjectStatus;
  steps: { title: string }[];
  materials: { name: string; quantity: number; estimatedCost?: number }[];
}

interface ProjectsContextValue {
  projects: Project[];
  isLoading: boolean;
  error: string | null;
  refreshProjects: () => Promise<void>;
  addProject: (input: NewProjectInput) => Promise<void>;
  toggleStep: (projectId: string, stepId: string) => void;
  toggleMaterial: (projectId: string, materialId: string) => void;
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

  const toggleStep = (projectId: string, stepId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              steps: p.steps.map((s) =>
                s.id === stepId ? { ...s, completed: !s.completed } : s,
              ),
            }
          : p,
      ),
    );
  };

  const toggleMaterial = (projectId: string, materialId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              materials: p.materials.map((m) =>
                m.id === materialId ? { ...m, purchased: !m.purchased } : m,
              ),
            }
          : p,
      ),
    );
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
