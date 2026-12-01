import type { CategoryColor, Priority } from "../types/api";

export const PRIORITY_LABEL: Record<Priority, string> = { low: "Baixa", medium: "Média", high: "Alta" };
export const PRIORITY_LEVEL: Record<Priority, 1 | 2 | 3> = { low: 1, medium: 2, high: 3 };

export const CATEGORY_COLOR_TOKEN: Record<CategoryColor, string> = {
  blue: "var(--cat-1)",
  sky: "var(--cat-2)",
  green: "var(--cat-3)",
  amber: "var(--cat-4)",
  rose: "var(--cat-5)",
  violet: "var(--cat-6)",
  slate: "var(--cat-7)",
};

export const CATEGORY_COLOR_LABEL: Record<CategoryColor, string> = {
  blue: "Azul",
  sky: "Celeste",
  green: "Verde",
  amber: "Âmbar",
  rose: "Rosa",
  violet: "Lilás",
  slate: "Cinza",
};

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

function diffInDays(fromIso: string, toIso: string): number {
  const ms = parseIsoDate(toIso).getTime() - parseIsoDate(fromIso).getTime();
  return Math.round(ms / 86_400_000);
}

export function formatDueDate(dueDate: string, today: string): string {
  const diff = diffInDays(today, dueDate);
  if (diff === 0) return "Hoje";
  if (diff === 1) return "Amanhã";
  if (diff === -1) return "Ontem";

  const date = parseIsoDate(dueDate);
  const sameYear = date.getFullYear() === parseIsoDate(today).getFullYear();
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(date);
}

export function describeOverdue(dueDate: string, today: string): string {
  const days = diffInDays(dueDate, today);
  if (days <= 0) return "";
  return days === 1 ? "Venceu ontem." : `Venceu há ${days} dias.`;
}

export function formatLongDate(date: Date): string {
  const text = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase() || "?";
}

export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}
