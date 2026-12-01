import { describe, expect, it } from "vitest";
import { describeOverdue, formatDueDate, initials, plural, toIsoDate } from "./format";

describe("formatDueDate", () => {
  const today = "2026-12-01";

  it.each([
    ["2026-12-01", "Hoje"],
    ["2026-12-02", "Amanhã"],
    ["2026-11-30", "Ontem"],
  ])("%s → %s", (due, expected) => {
    expect(formatDueDate(due, today)).toBe(expected);
  });

  it("mesmo ano: dia e mês abreviado", () => {
    expect(formatDueDate("2026-11-28", today)).toMatch(/^28 de nov\.?$|^28 nov\.?$/);
  });

  it("outro ano: inclui o ano", () => {
    expect(formatDueDate("2027-01-15", today)).toContain("2027");
  });
});

describe("describeOverdue", () => {
  it("conta os dias de atraso", () => {
    expect(describeOverdue("2026-11-28", "2026-12-01")).toBe("Venceu há 3 dias.");
    expect(describeOverdue("2026-11-30", "2026-12-01")).toBe("Venceu ontem.");
    expect(describeOverdue("2026-12-01", "2026-12-01")).toBe("");
  });
});

describe("utilitários", () => {
  it("initials pega a primeira e a última inicial", () => {
    expect(initials("Ana Maria Souza")).toBe("AS");
    expect(initials("ana")).toBe("A");
    expect(initials("   ")).toBe("?");
  });

  it("plural concorda com a quantidade", () => {
    expect(plural(1, "tarefa")).toBe("1 tarefa");
    expect(plural(3, "categoria")).toBe("3 categorias");
  });

  it("toIsoDate usa a data local", () => {
    expect(toIsoDate(new Date(2026, 11, 1, 23, 59))).toBe("2026-12-01");
  });
});
