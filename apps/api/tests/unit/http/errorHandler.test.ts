import type { NextFunction, Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { ConflictError, ValidationError } from "../../../src/domain/errors/AppError.js";
import { createErrorHandler } from "../../../src/http/middlewares/errorHandler.js";

function mockResponse() {
  const res = { status: vi.fn(), json: vi.fn() };
  res.status.mockReturnValue(res);
  return res;
}

const dummyReq = {} as Request;
const dummyNext = (() => {}) as NextFunction;

describe("errorHandler (mock de Response, dummies de Request e next)", () => {
  it("converte AppError no status e no corpo padrão, com detalhes por campo", () => {
    const res = mockResponse();
    const handler = createErrorHandler({ error: vi.fn() });

    handler(
      new ValidationError("Confira os campos.", { title: ["Muito curto."] }),
      dummyReq,
      res as unknown as Response,
      dummyNext,
    );

    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: "VALIDATION_ERROR",
        message: "Confira os campos.",
        details: { title: ["Muito curto."] },
      },
    });
  });

  it("usa o status da subclasse (409 para conflito)", () => {
    const res = mockResponse();
    createErrorHandler({ error: vi.fn() })(
      new ConflictError("EMAIL_TAKEN", "E-mail em uso."),
      dummyReq,
      res as unknown as Response,
      dummyNext,
    );
    expect(res.status).toHaveBeenCalledWith(409);
  });

  it("transforma erro inesperado em 500 sem vazar a mensagem interna e registra no logger", () => {
    const res = mockResponse();
    const logger = { error: vi.fn() };
    const boom = new Error("SQLITE_CORRUPT: detalhe interno");

    createErrorHandler(logger)(boom, dummyReq, res as unknown as Response, dummyNext);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: { code: "INTERNAL_ERROR", message: "Erro interno. Tente novamente." },
    });
    expect(logger.error).toHaveBeenCalledWith(boom);
  });
});
