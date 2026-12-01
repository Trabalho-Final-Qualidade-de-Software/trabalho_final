import type { Env } from "./config/env.js";
import type { SqliteDatabase } from "./infrastructure/database/SqliteDatabase.js";

export interface Container {
  env: Env;
  db: SqliteDatabase;
}

export interface ContainerDeps {
  env: Env;
  db: SqliteDatabase;
}

export function buildContainer({ env, db }: ContainerDeps): Container {
  return { env, db };
}
