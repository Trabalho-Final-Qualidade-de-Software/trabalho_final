import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { signUp } from "../helpers/auth.js";
import { createTestApp, type TestApp } from "../helpers/testApp.js";

describe("Tarefas (rotas + banco real, stub FixedClock)", () => {
  let ctx: TestApp;

  beforeAll(() => {
    ctx = createTestApp({ today: "2026-12-01" });
  });

  afterAll(() => ctx.cleanup());

  it("rotas de tarefas exigem sessão (401)", async () => {
    const res = await request(ctx.app).post("/api/tasks").send({ title: "Sem login" });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("CRUD completo persiste no SQLite", async () => {
    const { agent, user } = await signUp(ctx.app);
    const { body: cat } = await agent
      .post("/api/categories")
      .send({ name: "Faculdade", color: "blue" })
      .expect(201);

    const created = await agent.post("/api/tasks").send({
      title: "Entregar relatório de testes",
      description: "Evidências do Playwright",
      priority: "high",
      dueDate: "2026-11-28",
      categoryId: cat.category.id,
    });
    expect(created.status).toBe(201);
    expect(created.body.task).toMatchObject({ priority: "high", overdue: true, categoryId: cat.category.id });
    const id = created.body.task.id as number;

    const row = ctx.container.db.connection
      .prepare("SELECT title, user_id FROM tasks WHERE id = ?")
      .get(id) as {
      title: string;
      user_id: number;
    };
    expect(row).toEqual({ title: "Entregar relatório de testes", user_id: user.id });

    const shown = await agent.get(`/api/tasks/${id}`).expect(200);
    expect(shown.body.task.title).toBe("Entregar relatório de testes");

    const done = await agent.patch(`/api/tasks/${id}`).send({ status: "done" }).expect(200);
    expect(done.body.task).toMatchObject({ status: "done", overdue: false });
    expect(done.body.task.completedAt).toEqual(expect.any(String));

    const edited = await agent.patch(`/api/tasks/${id}`).send({ title: "Relatório final", dueDate: null });
    expect(edited.status).toBe(200);
    expect(edited.body.task).toMatchObject({ title: "Relatório final", dueDate: null });

    await agent.delete(`/api/tasks/${id}`).expect(204);
    await agent.get(`/api/tasks/${id}`).expect(404);
  });

  it("filtra por status, prioridade, categoria e busca (com % tratado como texto)", async () => {
    const { agent } = await signUp(ctx.app);
    const { body: cat } = await agent
      .post("/api/categories")
      .send({ name: "Trabalho", color: "sky" })
      .expect(201);
    const create = (data: object) => agent.post("/api/tasks").send(data).expect(201);

    await create({ title: "Configurar Playwright", priority: "high", categoryId: cat.category.id });
    await create({ title: "Revisar 100% dos testes", priority: "low" });
    const { body: feita } = await create({ title: "Montar diagrama", priority: "medium" });
    await agent.patch(`/api/tasks/${feita.task.id}`).send({ status: "done" }).expect(200);

    const titles = async (query: string) =>
      ((await agent.get(`/api/tasks${query}`).expect(200)).body.tasks as Array<{ title: string }>).map(
        (t) => t.title,
      );

    expect(await titles("?status=done")).toEqual(["Montar diagrama"]);
    expect(await titles("?priority=high")).toEqual(["Configurar Playwright"]);
    expect(await titles(`?categoryId=${cat.category.id}`)).toEqual(["Configurar Playwright"]);
    expect(await titles("?search=PLAYWRIGHT")).toEqual(["Configurar Playwright"]);
    expect(await titles("?search=100%25")).toEqual(["Revisar 100% dos testes"]);
    expect(await titles("?search=%25")).toEqual(["Revisar 100% dos testes"]);
  });

  it("isola os dados entre usuários (tarefa alheia responde 404)", async () => {
    const ana = await signUp(ctx.app, "Ana");
    const bruno = await signUp(ctx.app, "Bruno");
    const { body } = await ana.agent.post("/api/tasks").send({ title: "Tarefa da Ana" }).expect(201);

    await bruno.agent.get(`/api/tasks/${body.task.id}`).expect(404);
    await bruno.agent.patch(`/api/tasks/${body.task.id}`).send({ status: "done" }).expect(404);
    await bruno.agent.delete(`/api/tasks/${body.task.id}`).expect(404);
    const list = await bruno.agent.get("/api/tasks").expect(200);
    expect(list.body.tasks).toEqual([]);
  });

  it("valida a entrada: título curto, data inválida e categoria de outro usuário", async () => {
    const ana = await signUp(ctx.app, "Ana");
    const bruno = await signUp(ctx.app, "Bruno");
    const { body: catBruno } = await bruno.agent
      .post("/api/categories")
      .send({ name: "Do Bruno", color: "rose" })
      .expect(201);

    const short = await ana.agent.post("/api/tasks").send({ title: "Re" });
    expect(short.status).toBe(422);
    expect(short.body.error.details.title).toEqual(["O título precisa ter pelo menos 3 caracteres."]);

    const badDate = await ana.agent.post("/api/tasks").send({ title: "Tarefa", dueDate: "2026-02-30" });
    expect(badDate.status).toBe(422);
    expect(badDate.body.error.details.dueDate).toEqual(["Data inválida."]);

    const foreign = await ana.agent
      .post("/api/tasks")
      .send({ title: "Tarefa", categoryId: catBruno.category.id });
    expect(foreign.status).toBe(422);
    expect(foreign.body.error.code).toBe("INVALID_CATEGORY");
  });
});
