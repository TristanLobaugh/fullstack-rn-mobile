import type {
  NewProjectInput,
  UpdateProjectInput,
} from "../context/ProjectsContext";
import type { Project } from "../types/project";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

export const fetchProjectsRequest = async (
  token: string,
): Promise<Project[]> => {
  const response = await fetch(`${API_URL}/api/projects`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Failed to load projects");
  }

  return data as Project[];
};

export const createProjectRequest = async (
  token: string,
  input: NewProjectInput,
): Promise<Project> => {
  const response = await fetch(`${API_URL}/api/projects`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Failed to create project");
  }

  return data as Project;
};

export const updateProjectRequest = async (
  token: string,
  projectId: string,
  input: UpdateProjectInput,
): Promise<Project> => {
  const response = await fetch(`${API_URL}/api/projects/${projectId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Failed to update project");
  }

  return data as Project;
};

export const deleteProjectRequest = async (
  token: string,
  projectId: string,
): Promise<void> => {
  const response = await fetch(`${API_URL}/api/projects/${projectId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error ?? "Failed to delete project");
  }
};
