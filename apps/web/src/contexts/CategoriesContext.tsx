import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "../services";
import type { Category, CategoryWithStats } from "../types/api";

interface CategoriesContextValue {
  categories: CategoryWithStats[];
  byId: ReadonlyMap<number, Category>;
  loaded: boolean;
  refresh: () => Promise<void>;
}

const CategoriesContext = createContext<CategoriesContextValue | null>(null);

export function CategoriesProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<CategoryWithStats[]>([]);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setCategories(await api.categories.list());
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refresh().catch(() => {});
  }, [refresh]);

  const value = useMemo(
    () => ({ categories, byId: new Map(categories.map((c) => [c.id, c])), loaded, refresh }),
    [categories, loaded, refresh],
  );

  return <CategoriesContext.Provider value={value}>{children}</CategoriesContext.Provider>;
}

export function useCategories(): CategoriesContextValue {
  const context = useContext(CategoriesContext);
  if (!context) throw new Error("useCategories precisa estar dentro de <CategoriesProvider>.");
  return context;
}
