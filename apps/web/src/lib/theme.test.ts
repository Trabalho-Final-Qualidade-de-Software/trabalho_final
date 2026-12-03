import { describe, expect, it } from "vitest";
import { isTheme, resolveTheme, toggleTheme } from "./theme";

describe("resolveTheme", () => {
  it("usa a escolha salva mesmo quando o sistema prefere o outro tema", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("sem escolha salva, segue o tema do sistema", () => {
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme(null, false)).toBe("light");
  });

  it("ignora um valor salvo inválido e volta ao tema do sistema", () => {
    expect(resolveTheme("azul", true)).toBe("dark");
    expect(resolveTheme("", false)).toBe("light");
  });
});

describe("toggleTheme", () => {
  it("alterna entre claro e escuro", () => {
    expect(toggleTheme("dark")).toBe("light");
    expect(toggleTheme("light")).toBe("dark");
  });
});

describe("isTheme", () => {
  it.each([
    ["light", true],
    ["dark", true],
    ["Dark", false],
    [null, false],
    [undefined, false],
  ])("isTheme(%s) é %s", (value, expected) => {
    expect(isTheme(value)).toBe(expected);
  });
});
