import type { Request, Response } from "express";
import type { CategoryService } from "../../application/services/CategoryService.js";
import type { CategoryChanges } from "../../domain/repositories/ICategoryRepository.js";
import { createCategorySchema, updateCategorySchema } from "../schemas/categorySchemas.js";
import { idParamSchema } from "../schemas/commonSchemas.js";
import { currentUserId } from "../session.js";
import { parseOrThrow } from "../validation.js";

export class CategoryController {
  constructor(private readonly categories: CategoryService) {}

  list = (req: Request, res: Response): void => {
    res.json({ categories: this.categories.list(currentUserId(req)) });
  };

  create = (req: Request, res: Response): void => {
    const input = parseOrThrow(createCategorySchema, req.body);
    res.status(201).json({ category: this.categories.create(currentUserId(req), input) });
  };

  update = (req: Request, res: Response): void => {
    const { id } = parseOrThrow(idParamSchema, req.params);
    const body = parseOrThrow(updateCategorySchema, req.body);
    const changes: CategoryChanges = {};
    if (body.name !== undefined) changes.name = body.name;
    if (body.color !== undefined) changes.color = body.color;
    res.json({ category: this.categories.update(currentUserId(req), id, changes) });
  };

  remove = (req: Request, res: Response): void => {
    const { id } = parseOrThrow(idParamSchema, req.params);
    this.categories.delete(currentUserId(req), id);
    res.status(204).end();
  };
}
