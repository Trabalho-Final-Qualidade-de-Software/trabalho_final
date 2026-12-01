import { useState } from "react";
import { Spinner } from "../components/atoms";
import { EmptyState } from "../components/molecules";
import { CategoryForm, CategoryTable, ConfirmDialog, PageHeader, PageIntro } from "../components/organisms";
import { useCategories } from "../contexts/CategoriesContext";
import { useToast } from "../contexts/ToastContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { plural } from "../lib/format";
import { ApiError, api, errorMessage } from "../services";
import type { CategoryColor, CategoryWithStats } from "../types/api";
import { WorkspaceLayout } from "./shared/WorkspaceLayout";

function nameError(err: unknown): string {
  return (err instanceof ApiError && err.fieldMessage("name")) || errorMessage(err);
}

export function CategoriesPage() {
  useDocumentTitle("Categorias");
  const notify = useToast();
  const { categories, loaded, refresh } = useCategories();
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<CategoryWithStats | null>(null);
  const [deleting, setDeleting] = useState(false);

  const create = async ({ name, color }: { name: string; color: CategoryColor }) => {
    setCreating(true);
    setCreateError(null);
    try {
      await api.categories.create(name, color);
      await refresh();
      notify("Categoria criada.");
      return true;
    } catch (err) {
      setCreateError(nameError(err));
      return false;
    } finally {
      setCreating(false);
    }
  };

  const rename = async (category: CategoryWithStats, name: string) => {
    try {
      await api.categories.update(category.id, { name });
      await refresh();
      notify("Categoria renomeada.");
      return null;
    } catch (err) {
      return nameError(err);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.categories.remove(toDelete.id);
      await refresh();
      notify("Categoria excluída.");
      setToDelete(null);
    } catch (err) {
      notify(errorMessage(err), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <WorkspaceLayout header={<PageHeader title="Categorias" />}>
      <PageIntro
        title="Categorias"
        description="Agrupe tarefas por contexto. Excluir uma categoria mantém as tarefas, que ficam sem categoria."
      />

      <CategoryForm submitting={creating} error={createError} onSubmit={create} />

      {!loaded ? (
        <div className="loading" role="status">
          <Spinner /> Carregando categorias…
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          title="Nenhuma categoria"
          description="Crie categorias como “Faculdade” ou “Trabalho” para agrupar suas tarefas."
        />
      ) : (
        <CategoryTable categories={categories} onRename={rename} onDelete={setToDelete} />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Excluir categoria"
        description={
          toDelete
            ? `“${toDelete.name}” será excluída. ${
                toDelete.taskCount > 0
                  ? `${plural(toDelete.taskCount, "tarefa")} ${toDelete.taskCount === 1 ? "fica" : "ficam"} sem categoria.`
                  : "Nenhuma tarefa usa esta categoria."
              }`
            : ""
        }
        confirmLabel="Excluir"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </WorkspaceLayout>
  );
}
