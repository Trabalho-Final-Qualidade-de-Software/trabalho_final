import { describe, expect, it } from "vitest";
import { loadEnv, shouldSeedDemoData } from "../../../src/config/env.js";

const STRONG_SECRET = "um-segredo-de-producao-com-mais-de-32-caracteres";

describe("shouldSeedDemoData", () => {
  it("liga por padrão em development e desliga em test", () => {
    expect(shouldSeedDemoData(loadEnv({ NODE_ENV: "development" }))).toBe(true);
    expect(shouldSeedDemoData(loadEnv({ NODE_ENV: "test" }))).toBe(false);
  });

  it("respeita SEED_DEMO_DATA fora de produção", () => {
    expect(shouldSeedDemoData(loadEnv({ NODE_ENV: "development", SEED_DEMO_DATA: "false" }))).toBe(false);
    expect(shouldSeedDemoData(loadEnv({ NODE_ENV: "test", SEED_DEMO_DATA: "true" }))).toBe(true);
  });

  it("nunca cria contas de demonstração em produção, nem com SEED_DEMO_DATA=true", () => {
    const env = loadEnv({ NODE_ENV: "production", JWT_SECRET: STRONG_SECRET, SEED_DEMO_DATA: "true" });
    expect(shouldSeedDemoData(env)).toBe(false);
  });

  it("recusa valor inválido", () => {
    expect(() => loadEnv({ SEED_DEMO_DATA: "sim" })).toThrow();
  });
});
