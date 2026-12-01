import { cpSync } from "node:fs";

cpSync("src/infrastructure/database/migrations", "dist/infrastructure/database/migrations", {
  recursive: true,
});
