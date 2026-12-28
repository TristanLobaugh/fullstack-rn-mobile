import { createContext, useContext, useState, type ReactNode } from "react";
import { MOCK_PROJECTS } from "../data/mockProjects";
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
  addProject: (input: NewProjectInput) => void;
  toggleStep: (projectId: string, stepId: string) => void;
  toggleMaterial: (projectId: string, materialId: string) => void;
}

const ProjectsContext = createContext<ProjectsContextValue | undefined>(
  undefined,
);

export const ProjectsProvider = ({ children }: { children: ReactNode }) => {
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);

  const addProject = (input: NewProjectInput) => {
    const newProject: Project = {
      id: String(Date.now()),
      title: input.title,
      room: input.room,
      status: input.status,
      steps: input.steps.map((s, idx) => ({
        id: `s-${Date.now()}-${idx}`,
        title: s.title,
        completed: false,
      })),
      materials: input.materials.map((m, idx) => ({
        id: `m-${Date.now()}-${idx}`,
        name: m.name,
        quantity: m.quantity,
        estimatedCost: m.estimatedCost,
        purchased: false,
      })),
      createdAt: new Date().toISOString(),
    };
    setProjects((prev) => [newProject, ...prev]);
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
      value={{ projects, addProject, toggleStep, toggleMaterial }}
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
