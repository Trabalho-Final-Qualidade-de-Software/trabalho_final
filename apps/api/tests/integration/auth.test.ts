import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { SESSION_COOKIE } from "../../src/http/session.js";
import { createTestApp, type TestApp } from "../helpers/testApp.js";

describe("Autenticação (rotas + middleware + banco real)", () => {
  let ctx: TestApp;

  beforeAll(() => {
    ctx = createTestApp();
  });

  afterAll(() => ctx.cleanup());

  it("cadastro cria a conta, grava no banco, define cookie httpOnly e mantém a sessão no /me", async () => {
    const agent = request.agent(ctx.app);

    const register = await agent
      .post("/api/auth/register")
      .send({ name: "Ana Souza", email: "Ana@Exemplo.com", password: "Senha123" });

    expect(register.status).toBe(201);
    expect(register.body.user).toMatchObject({ name: "Ana Souza", email: "ana@exemplo.com" });
    expect(register.body.user).not.toHaveProperty("passwordHash");
    const cookie = String(register.headers["set-cookie"]);
    expect(cookie).toContain(`${SESSION_COOKIE}=`);
    expect(cookie).toContain("HttpOnly");

    const row = ctx.container.db.connection
      .prepare("SELECT email, password_hash FROM users WHERE email = ?")
      .get("ana@exemplo.com") as { email: string; password_hash: string };
    expect(row.password_hash).toMatch(/^\$2[aby]\$/);
    expect(row.password_hash).not.toContain("Senha123");

    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe("ana@exemplo.com");
  });

  it("login com senha errada responde 401 INVALID_CREDENTIALS sem cookie", async () => {
    const res = await request(ctx.app)
      .post("/api/auth/login")
      .send({ email: "ana@exemplo.com", password: "errada123" });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("INVALID_CREDENTIALS");
    expect(res.headers["set-cookie"]).toBeUndefined();
  });

  it("login correto devolve o usuário e o cookie", async () => {
    const res = await request(ctx.app)
      .post("/api/auth/login")
      .send({ email: "ANA@exemplo.com", password: "Senha123" });

    expect(res.status).toBe(200);
    expect(String(res.headers["set-cookie"])).toContain(`${SESSION_COOKIE}=`);
  });

  it("middleware: rota privada sem cookie responde 401 UNAUTHENTICATED", async () => {
    const res = await request(ctx.app).get("/api/auth/me");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("middleware: token adulterado responde 401 INVALID_TOKEN", async () => {
    const res = await request(ctx.app)
      .get("/api/auth/me")
      .set("Cookie", `${SESSION_COOKIE}=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.assinatura-falsa`);
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("INVALID_TOKEN");
  });

  it("e-mail duplicado responde 409 EMAIL_TAKEN", async () => {
    const res = await request(ctx.app)
      .post("/api/auth/register")
      .send({ name: "Outra Ana", email: "ana@exemplo.com", password: "Senha123" });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EMAIL_TAKEN");
  });

  it("senha fraca responde 422 com a mensagem no campo password", async () => {
    const res = await request(ctx.app)
      .post("/api/auth/register")
      .send({ name: "Bruno", email: "bruno@exemplo.com", password: "abc" });
    expect(res.status).toBe(422);
    expect(res.body.error.details.password).toContain("A senha precisa ter pelo menos 8 caracteres.");
  });

  it("logout apaga o cookie e a sessão deixa de valer", async () => {
    const agent = request.agent(ctx.app);
    await agent.post("/api/auth/login").send({ email: "ana@exemplo.com", password: "Senha123" }).expect(200);

    await agent.post("/api/auth/logout").expect(204);

    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(401);
  });
});
