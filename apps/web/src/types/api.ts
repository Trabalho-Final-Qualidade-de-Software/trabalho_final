export type Priority = "low" | "medium" | "high";
export type TaskStatus = "pending" | "done";
export type CategoryColor = "blue" | "sky" | "green" | "amber" | "rose" | "violet" | "slate";

export const CATEGORY_COLORS: readonly CategoryColor[] = [
  "blue",
  "sky",
  "green",
  "amber",
  "rose",
  "violet",
  "slate",
];
export const PRIORITIES: readonly Priority[] = ["low", "medium", "high"];

export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  color: CategoryColor;
  createdAt: string;
}

export interface CategoryWithStats extends Category {
  taskCount: number;
  doneCount: number;
  overdueCount: number;
}

export interface Task {
  id: number;
  categoryId: number | null;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  overdue: boolean;
}

export interface TaskInput {
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null;
  categoryId: number | null;
  status?: TaskStatus;
}

export interface TaskFilters {
  status?: TaskStatus;
  priority?: Priority;
  categoryId?: number;
  search?: string;
}

export interface DashboardSummary {
  total: number;
  pending: number;
  done: number;
  overdue: number;
  dueThisWeek: number;
  completionRate: number;
}

export type FieldErrors = Record<string, string[]>;
