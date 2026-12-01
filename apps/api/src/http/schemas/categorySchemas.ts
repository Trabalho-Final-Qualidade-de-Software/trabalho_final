import { z } from "zod";
import { CATEGORY_COLORS } from "../../domain/entities/Category.js";

const name = z
  .string({ error: "Informe o nome da categoria." })
  .trim()
  .min(1, "Informe o nome da categoria.")
  .max(40, "O nome pode ter no máximo 40 caracteres.");

const color = z.enum(CATEGORY_COLORS, { error: "Escolha uma das cores disponíveis." });

export const createCategorySchema = z.object({ name, color: color.default("slate") });

export const updateCategorySchema = z
  .object({ name: name.optional(), color: color.optional() })
  .refine((data) => data.name !== undefined || data.color !== undefined, {
    message: "Informe o nome ou a cor.",
    path: ["_"],
  });
