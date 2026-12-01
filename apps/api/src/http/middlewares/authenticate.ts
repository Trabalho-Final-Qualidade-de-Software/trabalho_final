import type { RequestHandler } from "express";
import { UnauthorizedError } from "../../domain/errors/AppError.js";
import type { ITokenService } from "../../domain/ports/ITokenService.js";
import { SESSION_COOKIE } from "../session.js";

export function createAuthenticate(tokens: ITokenService): RequestHandler {
  return (req, _res, next) => {
    const token: unknown = req.cookies?.[SESSION_COOKIE];
    if (typeof token !== "string" || token.length === 0) {
      throw new UnauthorizedError("UNAUTHENTICATED", "Faça login para continuar.");
    }
    req.userId = tokens.verify(token).userId;
    next();
  };
}
