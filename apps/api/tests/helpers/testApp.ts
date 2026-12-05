import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Express } from "express";
import { createApp } from "../../src/app.js";
import { loadEnv } from "../../src/config/env.js";
import { buildContainer, type Container } from "../../src/container.js";
import { Migrator } from "../../src/infrastructure/database/Migrator.js";
import { SqliteDatabase } from "../../src/infrastructure/database/SqliteDatabase.js";
import { FixedClock } from "../doubles/FixedClock.js";

export interface TestApp {
  app: Express;
  container: Container;
  cleanup: () => void;
}

export interface TestAppOptions {
  today?: string;
  seed?: boolean;
  env?: Record<string, string>;
}

/**
 * No Windows com Node 22, o `node:sqlite` pode segurar o arquivo por alguns
 * instantes depois do `close()`, e apagar a pasta dá EBUSY. A limpeza do banco
 * temporário não faz parte do que o teste valida, então tentamos algumas vezes e,
 * se o arquivo continuar preso, deixamos a pasta para o sistema limpar.
 */
function removeTempDir(dir: string): void {
  try {
    rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "EBUSY" && code !== "EPERM") throw error;
  }
}

export function createTestApp({
  today = "2026-12-01",
  seed = false,
  env: envOverrides = {},
}: TestAppOptions = {}): TestApp {
  const dir = mkdtempSync(join(tmpdir(), "afazer-test-"));
  const env = loadEnv({
    NODE_ENV: "test",
    DATABASE_PATH: join(dir, "test.sqlite"),
    BCRYPT_ROUNDS: "4",
    ...envOverrides,
  });
  const db = new SqliteDatabase(env.DATABASE_PATH);
  const migrator = new Migrator(db);
  migrator.migrate();
  if (seed) migrator.seed();
  const container = buildContainer({ env, db, clock: new FixedClock(today) });

  return {
    app: createApp(container),
    container,
    cleanup: () => {
      db.close();
      removeTempDir(dir);
    },
  };
}
