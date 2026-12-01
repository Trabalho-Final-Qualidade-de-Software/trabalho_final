import type { IClock } from "../../domain/ports/IClock.js";

export function toLocalIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export class SystemClock implements IClock {
  now(): Date {
    return new Date();
  }

  today(): string {
    return toLocalIsoDate(this.now());
  }
}
