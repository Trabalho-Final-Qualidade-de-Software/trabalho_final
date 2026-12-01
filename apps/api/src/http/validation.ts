import type { z } from "zod";
import { ValidationError, type ErrorDetails } from "../domain/errors/AppError.js";

export function parseOrThrow<T extends z.ZodType>(schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details: ErrorDetails = {};
    for (const issue of result.error.issues) {
      const key = issue.path.length > 0 ? issue.path.join(".") : "_";
      (details[key] ??= []).push(issue.message);
    }
    throw new ValidationError("Confira os campos destacados.", details);
  }
  return result.data;
}
