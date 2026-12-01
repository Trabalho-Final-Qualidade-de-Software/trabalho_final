import { Task } from "../../src/domain/entities/Task.js";
import type {
  ITaskRepository,
  NewTaskData,
  TaskFilters,
} from "../../src/domain/repositories/ITaskRepository.js";

export class InMemoryTaskRepository implements ITaskRepository {
  private readonly items = new Map<number, Task>();
  private nextId = 1;

  constructor(private readonly createdAt = "2026-12-01T09:00:00.000Z") {}

  findMany(userId: number, filters: TaskFilters = {}): Task[] {
    const search = filters.search?.toLowerCase();
    return [...this.items.values()].filter(
      (t) =>
        t.userId === userId &&
        (filters.status === undefined || t.status === filters.status) &&
        (filters.priority === undefined || t.priority === filters.priority) &&
        (filters.categoryId === undefined || t.categoryId === filters.categoryId) &&
        (search === undefined || t.title.toLowerCase().includes(search)),
    );
  }

  findById(userId: number, id: number): Task | null {
    const task = this.items.get(id);
    return task && task.userId === userId ? new Task(task.snapshot()) : null;
  }

  create(data: NewTaskData): Task {
    const task = new Task({
      ...data,
      id: this.nextId++,
      status: "pending",
      completedAt: null,
      createdAt: this.createdAt,
      updatedAt: this.createdAt,
    });
    this.items.set(task.id, task);
    return new Task(task.snapshot());
  }

  save(task: Task): Task {
    this.items.set(task.id, new Task(task.snapshot()));
    return task;
  }

  delete(userId: number, id: number): boolean {
    return this.findById(userId, id) ? this.items.delete(id) : false;
  }
}
