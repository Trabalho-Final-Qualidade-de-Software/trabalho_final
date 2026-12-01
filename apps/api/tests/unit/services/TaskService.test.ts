import { beforeEach, describe, expect, it } from "vitest";
import { TaskService } from "../../../src/application/services/TaskService.js";
import { NotFoundError, ValidationError } from "../../../src/domain/errors/AppError.js";
import { FixedClock } from "../../doubles/FixedClock.js";
import { InMemoryCategoryRepository } from "../../doubles/InMemoryCategoryRepository.js";
import { InMemoryTaskRepository } from "../../doubles/InMemoryTaskRepository.js";

describe("TaskService (fakes InMemoryTaskRepository e InMemoryCategoryRepository, stub FixedClock)", () => {
  const ANA = 1;
  const BRUNO = 2;
  let categories: InMemoryCategoryRepository;
  let service: TaskService;

  beforeEach(() => {
    categories = new InMemoryCategoryRepository();
    service = new TaskService(new InMemoryTaskRepository(), categories, new FixedClock("2026-12-01"));
  });

  it("cria com valores padrão (prioridade média, sem prazo, sem categoria) e título sem espaços", () => {
    const task = service.create(ANA, { title: "  Revisar testes  " });
    expect(task).toMatchObject({
      title: "Revisar testes",
      description: "",
      priority: "medium",
      status: "pending",
      dueDate: null,
      categoryId: null,
      overdue: false,
    });
  });

  it("marca como atrasada pelo relógio injetado (stub)", () => {
    const task = service.create(ANA, { title: "Entregar relatório", dueDate: "2026-11-28" });
    expect(task.overdue).toBe(true);
  });

  it("recusa categoria de outro usuário com 422 INVALID_CATEGORY", () => {
    const deBruno = categories.create({ userId: BRUNO, name: "Trabalho", color: "sky" });

    expect(() => service.create(ANA, { title: "Tarefa", categoryId: deBruno.id })).toThrowError(
      ValidationError,
    );
    expect(() => service.create(ANA, { title: "Tarefa", categoryId: deBruno.id })).toThrowError(
      expect.objectContaining({
        code: "INVALID_CATEGORY",
        details: { categoryId: ["Escolha uma categoria válida."] },
      }),
    );
  });

  it("filtra por status e busca pelo título sem diferenciar maiúsculas", () => {
    service.create(ANA, { title: "Configurar Playwright" });
    const feita = service.create(ANA, { title: "Escrever testes do Playwright" });
    service.create(ANA, { title: "Comprar mantimentos" });
    service.update(ANA, feita.id, { status: "done" });

    expect(service.list(ANA, { search: "playwright" }).map((t) => t.title)).toEqual([
      "Configurar Playwright",
      "Escrever testes do Playwright",
    ]);
    expect(service.list(ANA, { status: "done" }).map((t) => t.title)).toEqual([
      "Escrever testes do Playwright",
    ]);
  });

  it("concluir grava completedAt com o instante do relógio e reabrir limpa", () => {
    const { id } = service.create(ANA, { title: "Pagar conta" });

    const done = service.update(ANA, id, { status: "done" });
    expect(done).toMatchObject({ status: "done", completedAt: "2026-12-01T12:00:00.000Z" });

    const reopened = service.update(ANA, id, { status: "pending" });
    expect(reopened).toMatchObject({ status: "pending", completedAt: null });
  });

  it("não encontra tarefa de outro usuário (404 TASK_NOT_FOUND)", () => {
    const { id } = service.create(ANA, { title: "Particular" });
    expect(() => service.get(BRUNO, id)).toThrowError(NotFoundError);
    expect(() => service.delete(BRUNO, id)).toThrowError(expect.objectContaining({ code: "TASK_NOT_FOUND" }));
  });
});
