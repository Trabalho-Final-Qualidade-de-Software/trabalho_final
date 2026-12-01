import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { signUp } from "../helpers/auth.js";
import { createTestApp, type TestApp } from "../helpers/testApp.js";

describe("Painel de métricas (rotas + banco real, stub FixedClock)", () => {
  let ctx: TestApp;

  beforeAll(() => {
    ctx = createTestApp({ today: "2026-12-01" });
  });

  afterAll(() => ctx.cleanup());

  it("exige sessão (401)", async () => {
    await request(ctx.app).get("/api/dashboard/summary").expect(401);
  });

  it("reflete criação e conclusão de tarefas", async () => {
    const { agent } = await signUp(ctx.app);

    const empty = await agent.get("/api/dashboard/summary").expect(200);
    expect(empty.body.summary).toMatchObject({ total: 0, completionRate: 0 });

    await agent.post("/api/tasks").send({ title: "Atrasada", dueDate: "2026-11-25" }).expect(201);
    await agent.post("/api/tasks").send({ title: "Esta semana", dueDate: "2026-12-03" }).expect(201);
    const { body } = await agent.post("/api/tasks").send({ title: "Sem prazo" }).expect(201);
    await agent.patch(`/api/tasks/${body.task.id}`).send({ status: "done" }).expect(200);

    const summary = await agent.get("/api/dashboard/summary").expect(200);
    expect(summary.body.summary).toEqual({
      total: 3,
      pending: 2,
      done: 1,
      overdue: 1,
      dueThisWeek: 1,
      completionRate: 33,
    });
  });
});
