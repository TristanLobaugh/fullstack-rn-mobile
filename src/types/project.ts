export interface Step {
  id: string;
  title: string;
  completed: boolean;
}

export interface Material {
  id: string;
  name: string;
  quantity: number;
  estimatedCost?: number;
  purchased: boolean;
}

export type ProjectStatus = "planned" | "in_progress" | "completed";

export const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: "planned", label: "Planned" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

export interface Project {
  id: string;
  title: string;
  room?: string;
  status: ProjectStatus;
  steps: Step[];
  materials: Material[];
  createdAt: string;
}
