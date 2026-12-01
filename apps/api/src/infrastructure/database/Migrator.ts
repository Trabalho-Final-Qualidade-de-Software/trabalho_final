import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { SqliteDatabase } from "./SqliteDatabase.js";

const DEFAULT_DIR = fileURLToPath(new URL("./migrations", import.meta.url));

export class Migrator {
  constructor(
    private readonly db: SqliteDatabase,
    private readonly directory: string = DEFAULT_DIR,
  ) {}

  migrate(): string[] {
    const conn = this.db.connection;
    conn.exec(
      `CREATE TABLE IF NOT EXISTS schema_migrations (
         name TEXT PRIMARY KEY,
         applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
       )`,
    );

    const applied = new Set(
      (conn.prepare("SELECT name FROM schema_migrations").all() as Array<{ name: string }>).map((r) => r.name),
    );

    const pending = readdirSync(this.directory)
      .filter((file) => /^\d{3}_.+\.sql$/.test(file))
      .sort()
      .filter((file) => !applied.has(file));

    for (const file of pending) {
      const sql = readFileSync(join(this.directory, file), "utf8");
      this.db.transaction(() => {
        conn.exec(sql);
        conn.prepare("INSERT INTO schema_migrations (name) VALUES (?)").run(file);
      });
    }

    return pending;
  }
}
