import type { RequestHandler } from "express";
import { AuthService } from "./application/services/AuthService.js";
import { CategoryService } from "./application/services/CategoryService.js";
import { DashboardService } from "./application/services/DashboardService.js";
import { TaskService } from "./application/services/TaskService.js";
import type { Env } from "./config/env.js";
import type { IClock } from "./domain/ports/IClock.js";
import type { IPasswordHasher } from "./domain/ports/IPasswordHasher.js";
import type { ITokenService } from "./domain/ports/ITokenService.js";
import type { SqliteDatabase } from "./infrastructure/database/SqliteDatabase.js";
import { SqliteCategoryRepository } from "./infrastructure/database/repositories/SqliteCategoryRepository.js";
import { SqliteTaskRepository } from "./infrastructure/database/repositories/SqliteTaskRepository.js";
import { SqliteUserRepository } from "./infrastructure/database/repositories/SqliteUserRepository.js";
import { BcryptPasswordHasher } from "./infrastructure/security/BcryptPasswordHasher.js";
import { JwtTokenService } from "./infrastructure/security/JwtTokenService.js";
import { SystemClock } from "./infrastructure/time/SystemClock.js";
import { AuthController } from "./http/controllers/AuthController.js";
import { CategoryController } from "./http/controllers/CategoryController.js";
import { DashboardController } from "./http/controllers/DashboardController.js";
import { TaskController } from "./http/controllers/TaskController.js";
import { createAuthenticate } from "./http/middlewares/authenticate.js";
import { createRateLimiter } from "./http/middlewares/rateLimiter.js";

export interface Container {
  env: Env;
  db: SqliteDatabase;
  tokens: ITokenService;
  hasher: IPasswordHasher;
  clock: IClock;
  authenticate: RequestHandler;
  loginRateLimiter: RequestHandler;
  controllers: {
    auth: AuthController;
    categories: CategoryController;
    tasks: TaskController;
    dashboard: DashboardController;
  };
}

export interface ContainerDeps {
  env: Env;
  db: SqliteDatabase;
  clock?: IClock;
}

export function buildContainer({ env, db, clock = new SystemClock() }: ContainerDeps): Container {
  const tokens = new JwtTokenService(env.JWT_SECRET, env.JWT_EXPIRES_IN_SECONDS);
  const hasher = new BcryptPasswordHasher(env.BCRYPT_ROUNDS);

  const users = new SqliteUserRepository(db);
  const categories = new SqliteCategoryRepository(db);
  const tasks = new SqliteTaskRepository(db);

  const authService = new AuthService(users, hasher, tokens);
  const categoryService = new CategoryService(categories, clock);
  const taskService = new TaskService(tasks, categories, clock);
  const dashboardService = new DashboardService(tasks, clock);

  return {
    env,
    db,
    tokens,
    hasher,
    clock,
    authenticate: createAuthenticate(tokens),
    loginRateLimiter: createRateLimiter({
      windowMs: env.LOGIN_RATE_LIMIT_WINDOW_MS,
      max: env.LOGIN_RATE_LIMIT_MAX_ATTEMPTS,
    }),
    controllers: {
      auth: new AuthController(authService, env),
      categories: new CategoryController(categoryService),
      tasks: new TaskController(taskService),
      dashboard: new DashboardController(dashboardService),
    },
  };
}
