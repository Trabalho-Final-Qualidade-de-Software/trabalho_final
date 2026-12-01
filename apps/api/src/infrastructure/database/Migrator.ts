import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { SqliteDatabase } from "./SqliteDatabase.js";

const SCHEMA_DIR = fileURLToPath(new URL("./migrations", import.meta.url));
const SEEDS_DIR = fileURLToPath(new URL("./migrations/seeds", import.meta.url));

export class Migrator {
  constructor(
    private readonly db: SqliteDatabase,
    private readonly schemaDirectory: string = SCHEMA_DIR,
    private readonly seedsDirectory: string = SEEDS_DIR,
  ) {}

  migrate(): string[] {
    return this.apply(this.schemaDirectory, "");
  }

  seed(): string[] {
    return this.apply(this.seedsDirectory, "seeds/");
  }

  private apply(directory: string, prefix: string): string[] {
    const conn = this.db.connection;
    conn.exec(
      `CREATE TABLE IF NOT EXISTS schema_migrations (
         name TEXT PRIMARY KEY,
         applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
       )`,
    );

    const applied = new Set(
      (conn.prepare("SELECT name FROM schema_migrations").all() as Array<{ name: string }>).map(
        (r) => r.name,
      ),
    );

    const pending = readdirSync(directory)
      .filter((file) => /^\d{3}_.+\.sql$/.test(file))
      .sort()
      .map((file) => ({ file, name: `${prefix}${file}` }))
      .filter(({ name }) => !applied.has(name));

    for (const { file, name } of pending) {
      const sql = readFileSync(join(directory, file), "utf8");
      this.db.transaction(() => {
        conn.exec(sql);
        conn.prepare("INSERT INTO schema_migrations (name) VALUES (?)").run(name);
      });
    }

    return pending.map(({ name }) => name);
  }
}
