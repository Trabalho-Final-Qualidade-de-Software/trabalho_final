import type { Request, Response } from "express";
import type {
  CreateTaskInput,
  TaskService,
  UpdateTaskInput,
} from "../../application/services/TaskService.js";
import type { TaskFilters } from "../../domain/repositories/ITaskRepository.js";
import { idParamSchema } from "../schemas/commonSchemas.js";
import { createTaskSchema, taskQuerySchema, updateTaskSchema } from "../schemas/taskSchemas.js";
import { currentUserId } from "../session.js";
import { parseOrThrow } from "../validation.js";

function defined<T extends object>(obj: T): T {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as T;
}

export class TaskController {
  constructor(private readonly tasks: TaskService) {}

  list = (req: Request, res: Response): void => {
    const filters = defined(parseOrThrow(taskQuerySchema, req.query)) as TaskFilters;
    res.json({ tasks: this.tasks.list(currentUserId(req), filters) });
  };

  show = (req: Request, res: Response): void => {
    const { id } = parseOrThrow(idParamSchema, req.params);
    res.json({ task: this.tasks.get(currentUserId(req), id) });
  };

  create = (req: Request, res: Response): void => {
    const input = defined(parseOrThrow(createTaskSchema, req.body)) as CreateTaskInput;
    res.status(201).json({ task: this.tasks.create(currentUserId(req), input) });
  };

  update = (req: Request, res: Response): void => {
    const { id } = parseOrThrow(idParamSchema, req.params);
    const input = defined(parseOrThrow(updateTaskSchema, req.body)) as UpdateTaskInput;
    res.json({ task: this.tasks.update(currentUserId(req), id, input) });
  };

  remove = (req: Request, res: Response): void => {
    const { id } = parseOrThrow(idParamSchema, req.params);
    this.tasks.delete(currentUserId(req), id);
    res.status(204).end();
  };
}
