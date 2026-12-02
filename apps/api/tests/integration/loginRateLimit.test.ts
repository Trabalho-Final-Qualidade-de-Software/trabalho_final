import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp, type TestApp } from "../helpers/testApp.js";

describe("Rate limiting no login (rotas + banco real)", () => {
  let ctx: TestApp;

  beforeAll(() => {
    ctx = createTestApp({
      env: { LOGIN_RATE_LIMIT_WINDOW_MS: "60000", LOGIN_RATE_LIMIT_MAX_ATTEMPTS: "3" },
    });
  });

  afterAll(() => ctx.cleanup());

  it("libera as tentativas dentro do limite e bloqueia com 429 a partir da excedente", async () => {
    const attempt = () =>
      request(ctx.app).post("/api/auth/login").send({ email: "ninguem@exemplo.com", password: "errada123" });

    for (let i = 0; i < 3; i++) {
      const res = await attempt();
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe("INVALID_CREDENTIALS");
    }

    const blocked = await attempt();
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe("TOO_MANY_REQUESTS");
  });

  it("não afeta outras rotas de autenticação, só /auth/login", async () => {
    const res = await request(ctx.app)
      .post("/api/auth/register")
      .send({ name: "Fulano", email: "fulano@exemplo.com", password: "Senha123" });

    expect(res.status).toBe(201);
  });
});
