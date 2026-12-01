import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Express } from "express";
import { createApp } from "../../src/app.js";
import { loadEnv } from "../../src/config/env.js";
import { buildContainer, type Container } from "../../src/container.js";
import { Migrator } from "../../src/infrastructure/database/Migrator.js";
import { SqliteDatabase } from "../../src/infrastructure/database/SqliteDatabase.js";

export interface TestApp {
  app: Express;
  container: Container;
  cleanup: () => void;
}

export function createTestApp(): TestApp {
  const dir = mkdtempSync(join(tmpdir(), "afazer-test-"));
  const env = loadEnv({ NODE_ENV: "test", DATABASE_PATH: join(dir, "test.sqlite"), BCRYPT_ROUNDS: "4" });
  const db = new SqliteDatabase(env.DATABASE_PATH);
  new Migrator(db).migrate();
  const container = buildContainer({ env, db });

  return {
    app: createApp(container),
    container,
    cleanup: () => {
      db.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
