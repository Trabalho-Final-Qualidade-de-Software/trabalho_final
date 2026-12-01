import { plural } from "../../lib/format";
import type { DashboardSummary } from "../../types/api";
import { ProgressBar } from "../atoms";
import { Stat } from "../molecules";

interface StatsStripProps {
  summary: DashboardSummary;
  categoriesCount: number;
}

export function StatsStrip({ summary, categoriesCount }: StatsStripProps) {
  return (
    <section className="stats" aria-label="Resumo">
      <Stat
        label="Total"
        value={summary.total}
        footer={categoriesCount > 0 ? `em ${plural(categoriesCount, "categoria")}` : "sem categorias"}
      />
      <Stat
        label="Pendentes"
        value={summary.pending}
        footer={
          summary.dueThisWeek === 0
            ? "nada vence em 7 dias"
            : `${summary.dueThisWeek} ${summary.dueThisWeek === 1 ? "vence" : "vencem"} em 7 dias`
        }
      />
      <Stat
        label="Atrasadas"
        value={summary.overdue}
        tone={summary.overdue > 0 ? "danger" : "default"}
        footer={summary.overdue > 0 ? "prazo já passou" : "tudo em dia"}
      />
      <Stat
        label="Concluídas"
        value={`${summary.completionRate}%`}
        footer={
          <>
            <span className="num">
              {summary.done} de {summary.total}
            </span>
            <ProgressBar value={summary.completionRate} label="Progresso das tarefas" />
          </>
        }
      />
    </section>
  );
}
