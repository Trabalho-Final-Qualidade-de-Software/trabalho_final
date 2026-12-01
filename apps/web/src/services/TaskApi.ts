import type { Task, TaskFilters, TaskInput } from "../types/api";
import type { HttpClient } from "./HttpClient";

export class TaskApi {
  constructor(private readonly http: HttpClient) {}

  async list(filters: TaskFilters = {}): Promise<Task[]> {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== "") params.set(key, String(value));
    }
    const query = params.toString();
    return (await this.http.get<{ tasks: Task[] }>(`/tasks${query ? `?${query}` : ""}`)).tasks;
  }

  async get(id: number): Promise<Task> {
    return (await this.http.get<{ task: Task }>(`/tasks/${id}`)).task;
  }

  async create(input: TaskInput): Promise<Task> {
    const { status: _status, ...data } = input;
    return (await this.http.post<{ task: Task }>("/tasks", data)).task;
  }

  async update(id: number, changes: Partial<TaskInput>): Promise<Task> {
    return (await this.http.patch<{ task: Task }>(`/tasks/${id}`, changes)).task;
  }

  remove(id: number): Promise<void> {
    return this.http.delete(`/tasks/${id}`);
  }
}
