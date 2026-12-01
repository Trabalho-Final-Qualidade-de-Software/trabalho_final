import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ButtonLink, Spinner } from "../components/atoms";
import { Alert, Breadcrumb } from "../components/molecules";
import { PageHeader, PageIntro, TaskForm } from "../components/organisms";
import { useCategories } from "../contexts/CategoriesContext";
import { useToast } from "../contexts/ToastContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { toIsoDate } from "../lib/format";
import { ApiError, api, errorMessage } from "../services";
import type { FieldErrors, Task, TaskInput } from "../types/api";
import { WorkspaceLayout } from "./shared/WorkspaceLayout";

function toInput(task: Task): TaskInput {
  return {
    title: task.title,
    description: task.description,
    priority: task.priority,
    dueDate: task.dueDate,
    categoryId: task.categoryId,
    status: task.status,
  };
}

export function TaskFormPage() {
  const { id } = useParams();
  const editing = id !== undefined;
  const taskId = Number(id);
  useDocumentTitle(editing ? "Editar tarefa" : "Nova tarefa");

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const notify = useToast();
  const { categories, refresh: refreshCategories } = useCategories();

  const [task, setTask] = useState<Task | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const invalidId = editing && (!Number.isInteger(taskId) || taskId <= 0);
  const loadError = invalidId ? "Tarefa não encontrada." : fetchError;

  useEffect(() => {
    if (!editing || invalidId) return;
    let active = true;
    api.tasks
      .get(taskId)
      .then((t) => active && setTask(t))
      .catch((err) => active && setFetchError(errorMessage(err)));
    return () => {
      active = false;
    };
  }, [editing, invalidId, taskId]);

  const presetCategory = Number(searchParams.get("categoria"));
  const initial: TaskInput | null = editing
    ? task && toInput(task)
    : {
        title: "",
        description: "",
        priority: "medium",
        dueDate: null,
        categoryId: Number.isInteger(presetCategory) && presetCategory > 0 ? presetCategory : null,
      };

  const handleSubmit = async (values: TaskInput) => {
    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    try {
      if (editing) {
        await api.tasks.update(taskId, values);
        notify("Tarefa salva.");
      } else {
        await api.tasks.create(values);
        notify("Tarefa criada.");
      }
      void refreshCategories().catch(() => {});
      navigate("/");
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) setFieldErrors(err.details);
      else setError(errorMessage(err));
      setSubmitting(false);
    }
  };

  const title = editing ? "Editar tarefa" : "Nova tarefa";

  return (
    <WorkspaceLayout
      narrow
      header={
        <PageHeader
          title={<Breadcrumb items={[{ label: "Tarefas", to: "/" }, { label: task?.title ?? title }]} />}
        />
      }
    >
      <PageIntro title={title} />
      {loadError ? (
        <div style={{ display: "grid", gap: "var(--space-3)", justifyItems: "start" }}>
          <Alert>{loadError}</Alert>
          <ButtonLink to="/" size="sm">
            Voltar para as tarefas
          </ButtonLink>
        </div>
      ) : initial === null ? (
        <div className="loading" role="status">
          <Spinner /> Carregando tarefa…
        </div>
      ) : (
        <TaskForm
          key={task?.id ?? "nova"}
          mode={editing ? "edit" : "create"}
          initial={initial}
          categories={categories}
          today={toIsoDate(new Date())}
          submitting={submitting}
          error={error}
          fieldErrors={fieldErrors}
          cancelTo="/"
          onSubmit={handleSubmit}
        />
      )}
    </WorkspaceLayout>
  );
}
