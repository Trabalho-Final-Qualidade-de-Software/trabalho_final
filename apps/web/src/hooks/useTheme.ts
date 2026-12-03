import { useEffect, useState } from "react";
import { THEME_STORAGE_KEY, isTheme, resolveTheme, toggleTheme, type Theme } from "../lib/theme";

function readInitialTheme(): Theme {
  // O script em index.html já aplicou o tema antes do React carregar.
  const applied = document.documentElement.dataset.theme;
  if (isTheme(applied)) return applied;

  let saved: string | null = null;
  try {
    saved = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    // localStorage indisponível (modo privado, por exemplo): segue o sistema.
  }
  return resolveTheme(saved, window.matchMedia("(prefers-color-scheme: dark)").matches);
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function toggle() {
    const next = toggleTheme(theme);
    setTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Sem localStorage, o tema muda só nesta visita.
    }
  }

  return { theme, toggle };
}
