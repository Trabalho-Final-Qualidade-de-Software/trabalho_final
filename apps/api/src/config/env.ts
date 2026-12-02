import { z } from "zod";

const DEV_SECRET = "dev-only-secret-change-me-before-production-0001";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_PATH: z.string().min(1).default("./data/afazer.sqlite"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET precisa ter pelo menos 32 caracteres.").default(DEV_SECRET),
  JWT_EXPIRES_IN_SECONDS: z.coerce
    .number()
    .int()
    .positive()
    .default(60 * 60 * 24 * 7),
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(10),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  LOGIN_RATE_LIMIT_WINDOW_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(15 * 60 * 1000),
  LOGIN_RATE_LIMIT_MAX_ATTEMPTS: z.coerce.number().int().positive().default(10),
  SEED_DEMO_DATA: z
    .enum(["true", "false"], { error: "SEED_DEMO_DATA deve ser true ou false." })
    .transform((value) => value === "true")
    .optional(),
});

export type Env = z.infer<typeof envSchema>;

export function shouldSeedDemoData(env: Env): boolean {
  if (env.NODE_ENV === "production") return false;
  return env.SEED_DEMO_DATA ?? env.NODE_ENV === "development";
}

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const env = envSchema.parse(source);
  if (env.NODE_ENV === "production" && env.JWT_SECRET === DEV_SECRET) {
    throw new Error("Defina um JWT_SECRET próprio em produção.");
  }
  return env;
}
