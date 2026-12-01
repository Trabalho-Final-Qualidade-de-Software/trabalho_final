import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { signUp } from "../helpers/auth.js";
import { createTestApp, type TestApp } from "../helpers/testApp.js";

describe("Categorias (rotas + banco real)", () => {
  let ctx: TestApp;

  beforeAll(() => {
    ctx = createTestApp({ today: "2026-12-01" });
  });

  afterAll(() => ctx.cleanup());

  it("exige sessão (401 sem cookie)", async () => {
    const res = await request(ctx.app).get("/api/categories");
    expect(res.status).toBe(401);
  });

  it("cria, lista com contagens, renomeia e exclui", async () => {
    const { agent, user } = await signUp(ctx.app);

    const created = await agent.post("/api/categories").send({ name: "Faculdade", color: "blue" });
    expect(created.status).toBe(201);
    const id = created.body.category.id as number;

    const insert = ctx.container.db.connection.prepare(
      "INSERT INTO tasks (user_id, category_id, title, status, due_date) VALUES (?, ?, ?, ?, ?)",
    );
    insert.run(user.id, id, "Feita", "done", "2026-11-20");
    insert.run(user.id, id, "Atrasada", "pending", "2026-11-28");
    insert.run(user.id, id, "Em dia", "pending", "2026-12-05");

    const list = await agent.get("/api/categories").expect(200);
    expect(list.body.categories).toEqual([
      expect.objectContaining({ id, name: "Faculdade", taskCount: 3, doneCount: 1, overdueCount: 1 }),
    ]);

    const renamed = await agent.patch(`/api/categories/${id}`).send({ name: "Universidade" });
    expect(renamed.status).toBe(200);
    expect(renamed.body.category.name).toBe("Universidade");

    await agent.delete(`/api/categories/${id}`).expect(204);
    const after = await agent.get("/api/categories").expect(200);
    expect(after.body.categories).toEqual([]);
  });

  it("excluir a categoria mantém as tarefas, agora sem categoria (ON DELETE SET NULL)", async () => {
    const { agent, user } = await signUp(ctx.app);
    const { body } = await agent
      .post("/api/categories")
      .send({ name: "Pessoal", color: "green" })
      .expect(201);
    ctx.container.db.connection
      .prepare("INSERT INTO tasks (user_id, category_id, title) VALUES (?, ?, ?)")
      .run(user.id, body.category.id, "Pagar conta");

    await agent.delete(`/api/categories/${body.category.id}`).expect(204);

    const task = ctx.container.db.connection
      .prepare("SELECT category_id FROM tasks WHERE user_id = ? AND title = ?")
      .get(user.id, "Pagar conta") as { category_id: number | null };
    expect(task.category_id).toBeNull();
  });

  it("nome duplicado (sem diferenciar maiúsculas) responde 409", async () => {
    const { agent } = await signUp(ctx.app);
    await agent.post("/api/categories").send({ name: "Trabalho", color: "sky" }).expect(201);
    const dup = await agent.post("/api/categories").send({ name: "trabalho", color: "rose" });
    expect(dup.status).toBe(409);
    expect(dup.body.error.details.name).toBeDefined();
  });

  it("cor fora da paleta responde 422", async () => {
    const { agent } = await signUp(ctx.app);
    const res = await agent.post("/api/categories").send({ name: "Estágio", color: "#ff00ff" });
    expect(res.status).toBe(422);
    expect(res.body.error.details.color).toBeDefined();
  });

  it("categoria de outro usuário responde 404 (não revela que existe)", async () => {
    const ana = await signUp(ctx.app, "Ana");
    const bruno = await signUp(ctx.app, "Bruno");
    const { body } = await ana.agent
      .post("/api/categories")
      .send({ name: "Segredo", color: "rose" })
      .expect(201);

    const res = await bruno.agent.patch(`/api/categories/${body.category.id}`).send({ name: "Invadido" });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("CATEGORY_NOT_FOUND");
  });
});
