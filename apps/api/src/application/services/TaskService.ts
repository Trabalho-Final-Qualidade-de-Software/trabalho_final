import { Task, type TaskDTO, type TaskDetails } from "../../domain/entities/Task.js";
import { NotFoundError, ValidationError } from "../../domain/errors/AppError.js";
import type { IClock } from "../../domain/ports/IClock.js";
import type { ICategoryRepository } from "../../domain/repositories/ICategoryRepository.js";
import type { ITaskRepository, TaskFilters } from "../../domain/repositories/ITaskRepository.js";
import type { Priority } from "../../domain/value-objects/Priority.js";
import type { TaskStatus } from "../../domain/value-objects/TaskStatus.js";

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: Priority;
  dueDate?: string | null;
  categoryId?: number | null;
}

export interface UpdateTaskInput extends TaskDetails {
  status?: TaskStatus;
}

export class TaskService {
  constructor(
    private readonly tasks: ITaskRepository,
    private readonly categories: ICategoryRepository,
    private readonly clock: IClock,
  ) {}

  list(userId: number, filters: TaskFilters = {}): TaskDTO[] {
    const today = this.clock.today();
    return this.tasks
      .findMany(userId, filters)
      .sort(Task.compare)
      .map((task) => task.toDTO(today));
  }

  get(userId: number, id: number): TaskDTO {
    return this.getOwned(userId, id).toDTO(this.clock.today());
  }

  create(userId: number, input: CreateTaskInput): TaskDTO {
    const categoryId = input.categoryId ?? null;
    this.ensureCategoryBelongsToUser(userId, categoryId);

    const task = this.tasks.create({
      userId,
      categoryId,
      title: input.title.trim(),
      description: (input.description ?? "").trim(),
      priority: input.priority ?? "medium",
      dueDate: input.dueDate ?? null,
    });
    return task.toDTO(this.clock.today());
  }

  update(userId: number, id: number, input: UpdateTaskInput): TaskDTO {
    const task = this.getOwned(userId, id);
    const { status, ...details } = input;
    if (details.categoryId !== undefined) {
      this.ensureCategoryBelongsToUser(userId, details.categoryId);
    }

    const now = this.clock.now();
    task.changeDetails(details, now);
    if (status === "done") task.complete(now);
    if (status === "pending") task.reopen(now);

    return this.tasks.save(task).toDTO(this.clock.today());
  }

  delete(userId: number, id: number): void {
    this.getOwned(userId, id);
    this.tasks.delete(userId, id);
  }

  private getOwned(userId: number, id: number): Task {
    const task = this.tasks.findById(userId, id);
    if (!task) {
      throw new NotFoundError("TASK_NOT_FOUND", "Tarefa não encontrada.");
    }
    return task;
  }

  private ensureCategoryBelongsToUser(userId: number, categoryId: number | null): void {
    if (categoryId !== null && !this.categories.findById(userId, categoryId)) {
      throw new ValidationError(
        "Categoria inválida.",
        { categoryId: ["Escolha uma categoria válida."] },
        "INVALID_CATEGORY",
      );
    }
  }
}
