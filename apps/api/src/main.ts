import { createApp } from "./app.js";
import { loadEnv } from "./config/env.js";
import { buildContainer } from "./container.js";
import { Migrator } from "./infrastructure/database/Migrator.js";
import { SqliteDatabase } from "./infrastructure/database/SqliteDatabase.js";

const env = loadEnv();
const db = new SqliteDatabase(env.DATABASE_PATH);
const applied = new Migrator(db).migrate();
if (applied.length > 0) {
  console.info(`Migrações aplicadas: ${applied.join(", ")}`);
}

const app = createApp(buildContainer({ env, db }));
const server = app.listen(env.PORT, () => {
  console.info(`API do Afazer em http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

function shutdown(signal: string): void {
  console.info(`${signal} recebido, encerrando…`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
