import type { Request, Response } from "express";
import type { AuthService } from "../../application/services/AuthService.js";
import type { Env } from "../../config/env.js";
import { loginSchema, registerSchema } from "../schemas/authSchemas.js";
import { SESSION_COOKIE, currentUserId, sessionCookieOptions } from "../session.js";
import { parseOrThrow } from "../validation.js";

export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly env: Env,
  ) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const input = parseOrThrow(registerSchema, req.body);
    const { user, token } = await this.auth.register(input);
    res.cookie(SESSION_COOKIE, token, sessionCookieOptions(this.env));
    res.status(201).json({ user });
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const input = parseOrThrow(loginSchema, req.body);
    const { user, token } = await this.auth.login(input);
    res.cookie(SESSION_COOKIE, token, sessionCookieOptions(this.env));
    res.json({ user });
  };

  logout = (_req: Request, res: Response): void => {
    const { maxAge: _maxAge, ...options } = sessionCookieOptions(this.env);
    res.clearCookie(SESSION_COOKIE, options);
    res.status(204).end();
  };

  me = (req: Request, res: Response): void => {
    res.json({ user: this.auth.getProfile(currentUserId(req)) });
  };
}
