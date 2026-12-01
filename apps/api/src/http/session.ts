import type { CookieOptions, Request } from "express";
import type { Env } from "../config/env.js";
import { UnauthorizedError } from "../domain/errors/AppError.js";

export const SESSION_COOKIE = "afazer_session";

export function sessionCookieOptions(env: Env): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: env.JWT_EXPIRES_IN_SECONDS * 1000,
  };
}

export function currentUserId(req: Request): number {
  if (req.userId === undefined) {
    throw new UnauthorizedError();
  }
  return req.userId;
}
