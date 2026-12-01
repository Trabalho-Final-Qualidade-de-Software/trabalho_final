import { beforeEach, describe, expect, it } from "vitest";
import { DashboardService } from "../../../src/application/services/DashboardService.js";
import { TaskService } from "../../../src/application/services/TaskService.js";
import { FixedClock } from "../../doubles/FixedClock.js";
import { InMemoryCategoryRepository } from "../../doubles/InMemoryCategoryRepository.js";
import { InMemoryTaskRepository } from "../../doubles/InMemoryTaskRepository.js";

describe("DashboardService (fake InMemoryTaskRepository, stub FixedClock)", () => {
  const ANA = 1;
  let tasks: TaskService;
  let dashboard: DashboardService;

  beforeEach(() => {
    const repo = new InMemoryTaskRepository();
    const clock = new FixedClock("2026-12-01");
    tasks = new TaskService(repo, new InMemoryCategoryRepository(), clock);
    dashboard = new DashboardService(repo, clock);
  });

  it("sem tarefas: tudo zero e taxa 0 (sem dividir por zero)", () => {
    expect(dashboard.summary(ANA)).toEqual({
      total: 0,
      pending: 0,
      done: 0,
      overdue: 0,
      dueThisWeek: 0,
      completionRate: 0,
    });
  });

  it("conta atrasadas e as que vencem nos próximos 7 dias (de hoje até hoje + 6)", () => {
    tasks.create(ANA, { title: "Atrasada", dueDate: "2026-11-30" });
    tasks.create(ANA, { title: "Vence hoje", dueDate: "2026-12-01" });
    tasks.create(ANA, { title: "Último dia da janela", dueDate: "2026-12-07" });
    tasks.create(ANA, { title: "Fora da janela", dueDate: "2026-12-08" });
    tasks.create(ANA, { title: "Sem prazo" });

    expect(dashboard.summary(ANA)).toMatchObject({ total: 5, pending: 5, overdue: 1, dueThisWeek: 2 });
  });

  it("concluídas não contam como atrasadas nem da semana, e a taxa é arredondada", () => {
    const a = tasks.create(ANA, { title: "Feita atrasada", dueDate: "2026-11-01" });
    tasks.create(ANA, { title: "Pendente 1" });
    tasks.create(ANA, { title: "Pendente 2" });
    tasks.update(ANA, a.id, { status: "done" });

    expect(dashboard.summary(ANA)).toMatchObject({
      total: 3,
      done: 1,
      pending: 2,
      overdue: 0,
      completionRate: 33,
    });
  });

  it("considera só as tarefas do usuário", () => {
    tasks.create(2, { title: "De outro usuário" });
    expect(dashboard.summary(ANA).total).toBe(0);
  });
});
