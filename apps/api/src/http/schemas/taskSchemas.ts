import { z } from "zod";
import { PRIORITIES } from "../../domain/value-objects/Priority.js";
import { TASK_STATUSES } from "../../domain/value-objects/TaskStatus.js";

const emptyToUndefined = (value: unknown) => (value === "" ? undefined : value);

const isRealDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

const title = z
  .string({ error: "Informe o título." })
  .trim()
  .min(3, "O título precisa ter pelo menos 3 caracteres.")
  .max(120, "O título pode ter no máximo 120 caracteres.");

const description = z.string().trim().max(500, "A descrição pode ter no máximo 500 caracteres.");

const priority = z.enum(PRIORITIES, { error: "Escolha baixa, média ou alta." });

const dueDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use o formato AAAA-MM-DD.")
  .refine(isRealDate, "Data inválida.")
  .nullable();

const categoryId = z.number({ error: "Escolha uma categoria válida." }).int().positive().nullable();

export const createTaskSchema = z.object({
  title,
  description: description.optional(),
  priority: priority.optional(),
  dueDate: z.preprocess(emptyToUndefined, dueDate.optional()),
  categoryId: categoryId.optional(),
});

export const updateTaskSchema = z
  .object({
    title: title.optional(),
    description: description.optional(),
    priority: priority.optional(),
    dueDate: z.preprocess((v) => (v === "" ? null : v), dueDate.optional()),
    categoryId: categoryId.optional(),
    status: z.enum(TASK_STATUSES, { error: "Status inválido." }).optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "Informe ao menos um campo para alterar.",
    path: ["_"],
  });

export const taskQuerySchema = z.object({
  status: z.preprocess(emptyToUndefined, z.enum(TASK_STATUSES).optional()),
  priority: z.preprocess(emptyToUndefined, priority.optional()),
  categoryId: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().optional()),
  search: z.preprocess(emptyToUndefined, z.string().trim().max(100).optional()),
});
