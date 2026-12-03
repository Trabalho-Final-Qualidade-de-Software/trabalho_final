export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "afazer:theme";

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

/** A escolha salva pelo usuário vence; sem escolha válida, segue o sistema operacional. */
export function resolveTheme(saved: string | null, prefersDark: boolean): Theme {
  if (isTheme(saved)) return saved;
  return prefersDark ? "dark" : "light";
}

export function toggleTheme(theme: Theme): Theme {
  return theme === "dark" ? "light" : "dark";
}
