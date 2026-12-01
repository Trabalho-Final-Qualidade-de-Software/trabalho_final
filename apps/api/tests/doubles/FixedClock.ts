import type { IClock } from "../../src/domain/ports/IClock.js";

export class FixedClock implements IClock {
  constructor(private readonly isoDate: string) {}

  now(): Date {
    return new Date(`${this.isoDate}T12:00:00.000Z`);
  }

  today(): string {
    return this.isoDate;
  }
}
