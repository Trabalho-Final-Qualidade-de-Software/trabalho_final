import type { Task } from "../entities/Task.js";
import type { Priority } from "../value-objects/Priority.js";
import type { TaskStatus } from "../value-objects/TaskStatus.js";

export interface TaskFilters {
  status?: TaskStatus;
  priority?: Priority;
  categoryId?: number;
  search?: string;
}

export interface NewTaskData {
  userId: number;
  categoryId: number | null;
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null;
}

export interface ITaskRepository {
  findMany(userId: number, filters?: TaskFilters): Task[];
  findById(userId: number, id: number): Task | null;
  create(data: NewTaskData): Task;
  save(task: Task): Task;
  delete(userId: number, id: number): boolean;
}
