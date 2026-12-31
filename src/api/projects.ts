import type { NewProjectInput } from "../context/ProjectsContext";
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
