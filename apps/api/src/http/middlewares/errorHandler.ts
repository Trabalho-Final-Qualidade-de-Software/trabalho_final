import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError, NotFoundError } from "../../domain/errors/AppError.js";

interface ErrorBody {
  error: { code: string; message: string; details?: Record<string, string[]> };
}

function isBodyParserError(err: unknown): err is { type: string; status: number } {
  return typeof err === "object" && err !== null && "type" in err && "status" in err;
}

export function createErrorHandler(logger: Pick<Console, "error"> = console): ErrorRequestHandler {
  return (err, _req, res, _next) => {
    if (err instanceof AppError) {
      const body: ErrorBody = { error: { code: err.code, message: err.message } };
      if (err.details) body.error.details = err.details;
      res.status(err.statusCode).json(body);
      return;
    }

    if (isBodyParserError(err) && err.type === "entity.parse.failed") {
      res
        .status(400)
        .json({ error: { code: "INVALID_JSON", message: "O corpo da requisição não é um JSON válido." } });
      return;
    }

    logger.error(err);
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Erro interno. Tente novamente." } });
  };
}

export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(new NotFoundError("NOT_FOUND", "Rota não encontrada."));
};
