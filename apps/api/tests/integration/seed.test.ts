import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Migrator } from "../../src/infrastructure/database/Migrator.js";
import { toLocalIsoDate } from "../../src/infrastructure/time/SystemClock.js";
import { createTestApp, type TestApp } from "../helpers/testApp.js";

describe("Dados de demonstração (migrações de seed + rotas + banco real)", () => {
  let ctx: TestApp;

  beforeAll(() => {
    ctx = createTestApp({ today: toLocalIsoDate(new Date()), seed: true });
  });

  afterAll(() => ctx.cleanup());

  const count = (sql: string) => (ctx.container.db.connection.prepare(sql).get() as { n: number }).n;

  it("cria só o usuário de teste, com 4 categorias e 12 tarefas", () => {
    expect(count("SELECT COUNT(*) AS n FROM users")).toBe(1);
    expect(count("SELECT COUNT(*) AS n FROM users WHERE email = 'test@email.com'")).toBe(1);
    expect(count("SELECT COUNT(*) AS n FROM categories")).toBe(4);
    expect(count("SELECT COUNT(*) AS n FROM tasks")).toBe(12);
  });

  it("o login test@email.com / senha funciona e o painel já vem preenchido", async () => {
    const agent = request.agent(ctx.app);
    await agent.post("/api/auth/login").send({ email: "test@email.com", password: "senha" }).expect(200);

    const { body } = await agent.get("/api/dashboard/summary").expect(200);
    expect(body.summary).toEqual({
      total: 12,
      pending: 9,
      done: 3,
      overdue: 2,
      dueThisWeek: 3,
      completionRate: 25,
    });

    const categories = await agent.get("/api/categories").expect(200);
    expect(categories.body.categories.map((c: { name: string }) => c.name)).toEqual([
      "Faculdade",
      "Pessoal",
      "Saúde",
      "Trabalho",
    ]);
  });

  it("senha errada para a conta de teste continua sendo recusada", async () => {
    const res = await request(ctx.app)
      .post("/api/auth/login")
      .send({ email: "test@email.com", password: "Senha123" });
    expect(res.status).toBe(401);
  });

  it("uma conta nova não vê os dados do usuário de teste", async () => {
    const agent = request.agent(ctx.app);
    await agent
      .post("/api/auth/register")
      .send({ name: "Pessoa Nova", email: "nova@email.com", password: "Senha123" })
      .expect(201);

    const { body } = await agent.get("/api/tasks").expect(200);
    expect(body.tasks).toEqual([]);
  });

  it("rodar o seed de novo não duplica nada", () => {
    const again = new Migrator(ctx.container.db).seed();
    expect(again).toEqual([]);
    expect(count("SELECT COUNT(*) AS n FROM users WHERE email = 'test@email.com'")).toBe(1);
    expect(count("SELECT COUNT(*) AS n FROM categories")).toBe(4);
  });

  it("sem seed, o banco nasce vazio (testes e produção)", () => {
    const clean = createTestApp();
    try {
      expect(
        (clean.container.db.connection.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number }).n,
      ).toBe(0);
    } finally {
      clean.cleanup();
    }
  });
});
