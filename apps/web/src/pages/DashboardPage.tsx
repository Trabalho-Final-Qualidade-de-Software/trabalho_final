import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ButtonLink, Button, Spinner } from "../components/atoms";
import { Alert, EmptyState } from "../components/molecules";
import {
  ConfirmDialog,
  PageHeader,
  PageIntro,
  StatsStrip,
  TaskTable,
  TaskToolbar,
  type StatusFilter,
  type ToolbarState,
} from "../components/organisms";
import { useCategories } from "../contexts/CategoriesContext";
import { useToast } from "../contexts/ToastContext";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { formatLongDate, toIsoDate } from "../lib/format";
import { api, errorMessage } from "../services";
import { PRIORITIES, type DashboardSummary, type Priority, type Task } from "../types/api";
import { WorkspaceLayout } from "./shared/WorkspaceLayout";

function readToolbar(params: URLSearchParams): ToolbarState {
  const status = params.get("status");
  const priority = params.get("prioridade");
  const category = Number(params.get("categoria"));
  return {
    status: status === "pending" || status === "done" ? status : "all",
    search: params.get("busca") ?? "",
    priority: PRIORITIES.includes(priority as Priority) ? (priority as Priority) : "",
    categoryId: Number.isInteger(category) && category > 0 ? category : "",
  };
}

function writeToolbar(state: ToolbarState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.status !== "all") params.set("status", state.status);
  if (state.search) params.set("busca", state.search);
  if (state.priority) params.set("prioridade", state.priority);
  if (state.categoryId !== "") params.set("categoria", String(state.categoryId));
  return params;
}

export function DashboardPage() {
  useDocumentTitle("Tarefas");
  const notify = useToast();
  const { categories, byId, refresh: refreshCategories } = useCategories();
  const [params, setParams] = useSearchParams();
  const toolbar = readToolbar(params);
  const search = useDebouncedValue(toolbar.search.trim());

  // O setSearchParams aplica a mudança da URL numa transição, então dois eventos
  // seguidos (clicar numa aba e já digitar na busca) leriam o filtro antigo e o
  // segundo desfaria o primeiro. Guardamos o estado mais recente num ref.
  const latestToolbar = useRef(toolbar);
  const query = params.toString();
  useLayoutEffect(() => {
    latestToolbar.current = readToolbar(new URLSearchParams(query));
  }, [query]);
  const updateToolbar = (next: ToolbarState) => {
    latestToolbar.current = next;
    setParams(writeToolbar(next), { replace: true });
  };

  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [busyIds, setBusyIds] = useState<ReadonlySet<number>>(new Set());
  const [toDelete, setToDelete] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);
  const today = toIsoDate(new Date());

  const reload = useCallback(() => {
    setReloadKey((k) => k + 1);
    void refreshCategories().catch(() => {});
  }, [refreshCategories]);

  useEffect(() => {
    let active = true;
    api.tasks
      .list({
        ...(toolbar.priority ? { priority: toolbar.priority } : {}),
        ...(toolbar.categoryId !== "" ? { categoryId: toolbar.categoryId } : {}),
        ...(search ? { search } : {}),
      })
      .then((list) => {
        if (!active) return;
        setTasks(list);
        setLoadError(null);
      })
      .catch((err) => active && setLoadError(errorMessage(err)));
    return () => {
      active = false;
    };
  }, [toolbar.priority, toolbar.categoryId, search, reloadKey]);

  useEffect(() => {
    let active = true;
    api.dashboard
      .summary()
      .then((s) => active && setSummary(s))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const counts = useMemo<Record<StatusFilter, number>>(() => {
    const list = tasks ?? [];
    const done = list.filter((t) => t.status === "done").length;
    return { all: list.length, pending: list.length - done, done };
  }, [tasks]);

  const visible = useMemo(
    () => (tasks ?? []).filter((t) => toolbar.status === "all" || t.status === toolbar.status),
    [tasks, toolbar.status],
  );

  const hasFilters =
    toolbar.search !== "" || toolbar.priority !== "" || toolbar.categoryId !== "" || toolbar.status !== "all";

  const toggle = async (task: Task) => {
    const nextStatus = task.status === "done" ? "pending" : "done";
    const replace = (status: Task["status"], overdue: boolean) =>
      setTasks((list) => list?.map((t) => (t.id === task.id ? { ...t, status, overdue } : t)) ?? list);

    setBusyIds((ids) => new Set(ids).add(task.id));
    replace(nextStatus, nextStatus === "done" ? false : task.overdue);
    try {
      await api.tasks.update(task.id, { status: nextStatus });
      notify(nextStatus === "done" ? "Tarefa concluída." : "Tarefa reaberta.");
      reload();
    } catch (err) {
      replace(task.status, task.overdue);
      notify(errorMessage(err), "error");
    } finally {
      setBusyIds((ids) => {
        const next = new Set(ids);
        next.delete(task.id);
        return next;
      });
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.tasks.remove(toDelete.id);
      notify("Tarefa excluída.");
      setToDelete(null);
      reload();
    } catch (err) {
      notify(errorMessage(err), "error");
    } finally {
      setDeleting(false);
    }
  };

  const renderList = () => {
    if (loadError) {
      return (
        <div style={{ display: "grid", gap: "var(--space-3)", justifyItems: "start" }}>
          <Alert>{loadError}</Alert>
          <Button size="sm" onClick={reload}>
            Tentar de novo
          </Button>
        </div>
      );
    }
    if (tasks === null) {
      return (
        <div className="loading" role="status">
          <Spinner /> Carregando tarefas…
        </div>
      );
    }
    if (summary?.total === 0 && !hasFilters) {
      return (
        <EmptyState
          title="Nenhuma tarefa ainda"
          description="Crie uma tarefa para começar. Ela aparece aqui com prioridade, categoria e prazo."
          action={
            <ButtonLink to="/tarefas/nova" size="sm" icon="plus">
              Nova tarefa
            </ButtonLink>
          }
        />
      );
    }
    if (visible.length === 0) {
      return (
        <EmptyState
          title="Nenhuma tarefa encontrada"
          description="Nenhuma tarefa corresponde aos filtros escolhidos."
          action={
            <Button size="sm" onClick={() => updateToolbar(readToolbar(new URLSearchParams()))}>
              Limpar filtros
            </Button>
          }
        />
      );
    }
    return (
      <TaskTable
        tasks={visible}
        categoriesById={byId}
        today={today}
        busyIds={busyIds}
        onToggle={toggle}
        onDelete={setToDelete}
      />
    );
  };

  return (
    <WorkspaceLayout
      header={
        <PageHeader
          title="Tarefas"
          actions={
            <ButtonLink to="/tarefas/nova" variant="primary" size="sm" icon="plus">
              Nova tarefa
            </ButtonLink>
          }
        />
      }
    >
      <PageIntro title="Visão geral" description={formatLongDate(new Date())} />

      {summary && <StatsStrip summary={summary} categoriesCount={categories.length} />}

      <section aria-label="Lista de tarefas" style={{ display: "grid", gap: "var(--space-3)" }}>
        <TaskToolbar
          value={toolbar}
          counts={counts}
          categories={categories}
          onChange={(patch) => updateToolbar({ ...latestToolbar.current, ...patch })}
        />
        {renderList()}
      </section>

      <ConfirmDialog
        open={toDelete !== null}
        title="Excluir tarefa"
        description={`“${toDelete?.title ?? ""}” será excluída. Não é possível desfazer.`}
        confirmLabel="Excluir"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </WorkspaceLayout>
  );
}
