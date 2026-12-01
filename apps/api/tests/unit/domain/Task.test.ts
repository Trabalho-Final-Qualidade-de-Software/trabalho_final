import { describe, expect, it } from "vitest";
import { Task, type TaskProps } from "../../../src/domain/entities/Task.js";

function makeTask(overrides: Partial<TaskProps> = {}): Task {
  return new Task({
    id: 1,
    userId: 1,
    categoryId: null,
    title: "Entregar relatório",
    description: "",
    priority: "medium",
    status: "pending",
    dueDate: null,
    completedAt: null,
    createdAt: "2026-11-01T10:00:00.000Z",
    updatedAt: "2026-11-01T10:00:00.000Z",
    ...overrides,
  });
}

describe("Task.isOverdue", () => {
  const today = "2026-12-01";

  it.each([
    { dueDate: "2026-11-30", expected: true, caso: "prazo ontem" },
    { dueDate: "2026-12-01", expected: false, caso: "prazo hoje (ainda dá tempo)" },
    { dueDate: "2026-12-02", expected: false, caso: "prazo amanhã" },
    { dueDate: null, expected: false, caso: "sem prazo" },
  ])("pendente com $caso → $expected", ({ dueDate, expected }) => {
    expect(makeTask({ dueDate }).isOverdue(today)).toBe(expected);
  });

  it("tarefa concluída nunca está atrasada", () => {
    expect(makeTask({ dueDate: "2026-01-01", status: "done" }).isOverdue(today)).toBe(false);
  });
});

describe("Task.complete / reopen", () => {
  const now = new Date("2026-12-01T15:30:00.000Z");

  it("concluir grava status e data de conclusão", () => {
    const task = makeTask();
    task.complete(now);
    expect(task.snapshot()).toMatchObject({
      status: "done",
      completedAt: "2026-12-01T15:30:00.000Z",
      updatedAt: "2026-12-01T15:30:00.000Z",
    });
  });

  it("reabrir limpa a data de conclusão", () => {
    const task = makeTask({ status: "done", completedAt: "2026-11-20T10:00:00.000Z" });
    task.reopen(now);
    expect(task.snapshot()).toMatchObject({ status: "pending", completedAt: null });
  });

  it("concluir duas vezes mantém a primeira data (idempotente)", () => {
    const task = makeTask();
    task.complete(now);
    task.complete(new Date("2026-12-05T10:00:00.000Z"));
    expect(task.snapshot().completedAt).toBe("2026-12-01T15:30:00.000Z");
  });
});

describe("Task.compare (ordem da lista)", () => {
  it("pendentes antes de concluídas; prazo mais próximo primeiro; sem prazo por último; depois prioridade", () => {
    const tasks = [
      makeTask({ id: 1, title: "concluída", status: "done", dueDate: "2026-11-01" }),
      makeTask({ id: 2, title: "sem prazo alta", priority: "high" }),
      makeTask({ id: 3, title: "dia 5 baixa", dueDate: "2026-12-05", priority: "low" }),
      makeTask({ id: 4, title: "dia 5 alta", dueDate: "2026-12-05", priority: "high" }),
      makeTask({ id: 5, title: "dia 2", dueDate: "2026-12-02" }),
    ];

    expect(tasks.sort(Task.compare).map((t) => t.title)).toEqual([
      "dia 2",
      "dia 5 alta",
      "dia 5 baixa",
      "sem prazo alta",
      "concluída",
    ]);
  });
});
