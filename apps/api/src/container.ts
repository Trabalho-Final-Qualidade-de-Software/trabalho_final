import type { RequestHandler } from "express";
import { AuthService } from "./application/services/AuthService.js";
import type { Env } from "./config/env.js";
import type { IPasswordHasher } from "./domain/ports/IPasswordHasher.js";
import type { ITokenService } from "./domain/ports/ITokenService.js";
import type { SqliteDatabase } from "./infrastructure/database/SqliteDatabase.js";
import { SqliteUserRepository } from "./infrastructure/database/repositories/SqliteUserRepository.js";
import { BcryptPasswordHasher } from "./infrastructure/security/BcryptPasswordHasher.js";
import { JwtTokenService } from "./infrastructure/security/JwtTokenService.js";
import { AuthController } from "./http/controllers/AuthController.js";
import { createAuthenticate } from "./http/middlewares/authenticate.js";

export interface Container {
  env: Env;
  db: SqliteDatabase;
  tokens: ITokenService;
  hasher: IPasswordHasher;
  authenticate: RequestHandler;
  controllers: {
    auth: AuthController;
  };
}

export interface ContainerDeps {
  env: Env;
  db: SqliteDatabase;
}

export function buildContainer({ env, db }: ContainerDeps): Container {
  const tokens = new JwtTokenService(env.JWT_SECRET, env.JWT_EXPIRES_IN_SECONDS);
  const hasher = new BcryptPasswordHasher(env.BCRYPT_ROUNDS);

  const users = new SqliteUserRepository(db);

  const authService = new AuthService(users, hasher, tokens);

  return {
    env,
    db,
    tokens,
    hasher,
    authenticate: createAuthenticate(tokens),
    controllers: {
      auth: new AuthController(authService, env),
    },
  };
}
