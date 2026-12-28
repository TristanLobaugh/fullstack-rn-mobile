import type { Project } from "../types/project";

export const MOCK_PROJECTS: Project[] = [
  {
    id: "1",
    title: "Kitchen Backsplash",
    room: "Kitchen",
    status: "in_progress",
    steps: [
      { id: "s1", title: "Remove old tile", completed: true },
      { id: "s2", title: "Apply thinset and subway tile", completed: false },
    ],
    materials: [
      {
        id: "m1",
        name: "Subway tile",
        quantity: 4,
        estimatedCost: 120,
        purchased: true,
      },
    ],
    createdAt: "2026-12-25T17:48:46.180Z",
  },
  {
    id: "2",
    title: "Deck Staining",
    status: "planned",
    steps: [{ id: "s3", title: "Pressure wash boards", completed: false }],
    materials: [
      {
        id: "m2",
        name: "Cedar wood stain",
        quantity: 2,
        estimatedCost: 85,
        purchased: false,
      },
    ],
    createdAt: "2026-12-26T10:15:00.000Z",
  },
  {
    id: "3",
    title: "Bathroom Vanity Mirror",
    room: "Bathroom",
    status: "completed",
    steps: [{ id: "s4", title: "Mount wall anchors", completed: true }],
    materials: [
      {
        id: "m3",
        name: "LED Mirror",
        quantity: 1,
        estimatedCost: 180,
        purchased: true,
      },
    ],
    createdAt: "2026-12-20T14:30:00.000Z",
  },
];
