import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp, type TestApp } from "../helpers/testApp.js";

describe("Infraestrutura HTTP (app real + SQLite real)", () => {
  let ctx: TestApp;

  beforeAll(() => {
    ctx = createTestApp();
  });

  afterAll(() => ctx.cleanup());

  it("GET /api/health responde 200", async () => {
    const res = await request(ctx.app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("rota inexistente responde 404 no formato padrão", async () => {
    const res = await request(ctx.app).get("/api/nao-existe");
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("NOT_FOUND");
  });

  it("JSON malformado responde 400 INVALID_JSON", async () => {
    const res = await request(ctx.app)
      .post("/api/health")
      .set("Content-Type", "application/json")
      .send("{ invalido");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_JSON");
  });

  it("as migrações criam as tabelas do domínio", () => {
    const tables = ctx.container.db.connection
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .all()
      .map((row) => (row as { name: string }).name);
    expect(tables).toEqual(expect.arrayContaining(["users", "categories", "tasks", "schema_migrations"]));
  });
});
