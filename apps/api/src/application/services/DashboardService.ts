import type { IClock } from "../../domain/ports/IClock.js";
import type { ITaskRepository } from "../../domain/repositories/ITaskRepository.js";

export interface DashboardSummary {
  total: number;
  pending: number;
  done: number;
  overdue: number;
  dueThisWeek: number;
  completionRate: number;
}

const WEEK_DAYS = 7;

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export class DashboardService {
  constructor(
    private readonly tasks: ITaskRepository,
    private readonly clock: IClock,
  ) {}

  summary(userId: number): DashboardSummary {
    const today = this.clock.today();
    const lastDayOfWeek = addDays(today, WEEK_DAYS - 1);
    const tasks = this.tasks.findMany(userId);

    const total = tasks.length;
    const done = tasks.filter((t) => t.isDone).length;

    return {
      total,
      pending: total - done,
      done,
      overdue: tasks.filter((t) => t.isOverdue(today)).length,
      dueThisWeek: tasks.filter((t) => t.isDueWithin(today, lastDayOfWeek)).length,
      completionRate: total === 0 ? 0 : Math.round((done / total) * 100),
    };
  }
}
