import { beforeEach, describe, expect, it } from "vitest";
import { CategoryService } from "../../../src/application/services/CategoryService.js";
import { ConflictError, NotFoundError } from "../../../src/domain/errors/AppError.js";
import { FixedClock } from "../../doubles/FixedClock.js";
import { InMemoryCategoryRepository } from "../../doubles/InMemoryCategoryRepository.js";

describe("CategoryService (fake InMemoryCategoryRepository, stub FixedClock)", () => {
  const ANA = 1;
  const BRUNO = 2;
  let service: CategoryService;

  beforeEach(() => {
    service = new CategoryService(new InMemoryCategoryRepository(), new FixedClock("2026-12-01"));
  });

  it("cria categoria com o nome sem espaços nas pontas", () => {
    const category = service.create(ANA, { name: "  Faculdade  ", color: "blue" });
    expect(category).toMatchObject({ name: "Faculdade", color: "blue" });
    expect(service.list(ANA)).toHaveLength(1);
  });

  it("recusa nome repetido mesmo com maiúsculas diferentes (409 CATEGORY_NAME_TAKEN)", () => {
    service.create(ANA, { name: "Faculdade", color: "blue" });
    expect(() => service.create(ANA, { name: "FACULDADE", color: "green" })).toThrowError(ConflictError);
  });

  it("permite o mesmo nome para usuários diferentes", () => {
    service.create(ANA, { name: "Trabalho", color: "sky" });
    expect(() => service.create(BRUNO, { name: "Trabalho", color: "sky" })).not.toThrow();
  });

  it("renomear para o nome de outra categoria é conflito, mas mudar só a caixa do próprio nome não é", () => {
    const faculdade = service.create(ANA, { name: "Faculdade", color: "blue" });
    service.create(ANA, { name: "Pessoal", color: "green" });

    expect(() => service.update(ANA, faculdade.id, { name: "pessoal" })).toThrowError(
      expect.objectContaining({ code: "CATEGORY_NAME_TAKEN" }),
    );
    expect(service.update(ANA, faculdade.id, { name: "FACULDADE" }).name).toBe("FACULDADE");
  });

  it("não deixa alterar nem excluir categoria de outro usuário (404)", () => {
    const deAna = service.create(ANA, { name: "Faculdade", color: "blue" });
    expect(() => service.update(BRUNO, deAna.id, { color: "rose" })).toThrowError(NotFoundError);
    expect(() => service.delete(BRUNO, deAna.id)).toThrowError(
      expect.objectContaining({ code: "CATEGORY_NOT_FOUND" }),
    );
    expect(service.list(ANA)).toHaveLength(1);
  });
});
