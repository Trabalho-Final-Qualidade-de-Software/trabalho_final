import { useState, type FormEvent } from "react";
import { CATEGORY_COLOR_TOKEN } from "../../lib/format";
import type { CategoryWithStats } from "../../types/api";
import { Button, Dot, Input, ProgressBar } from "../atoms";

interface CategoryTableProps {
  categories: CategoryWithStats[];
  onRename: (category: CategoryWithStats, name: string) => Promise<string | null>;
  onDelete: (category: CategoryWithStats) => void;
}

function CategoryRow({
  category,
  onRename,
  onDelete,
}: {
  category: CategoryWithStats;
  onRename: CategoryTableProps["onRename"];
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(category.name);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const percent = category.taskCount === 0 ? 0 : (category.doneCount / category.taskCount) * 100;

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (name.trim() === "") return setError("Informe o nome da categoria.");
    setSaving(true);
    const message = await onRename(category, name.trim());
    setSaving(false);
    setError(message);
    if (!message) setEditing(false);
  };

  return (
    <div className="cat-row" role="row" data-testid="category-row">
      {editing ? (
        <form className="cat-row__edit" onSubmit={save} role="cell" aria-label={`Renomear ${category.name}`}>
          <Input
            aria-label="Novo nome"
            value={name}
            maxLength={40}
            autoFocus
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
            {...(error ? { "aria-invalid": true, title: error } : {})}
          />
          <Button type="submit" size="sm" variant="primary" loading={saving}>
            Salvar
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
            Cancelar
          </Button>
          {error && (
            <span className="field__error" role="alert">
              {error}
            </span>
          )}
        </form>
      ) : (
        <span className="cat-row__name" role="cell">
          <Dot color={category.color} />
          {category.name}
        </span>
      )}
      <span className="cat-row__progress" role="cell">
        <ProgressBar
          value={percent}
          label={`Concluídas em ${category.name}`}
          color={CATEGORY_COLOR_TOKEN[category.color]}
        />
        {category.doneCount}/{category.taskCount}
      </span>
      <span className="muted num" style={{ fontSize: "var(--text-sm)" }} role="cell">
        {category.overdueCount}
      </span>
      <div className="row__actions" role="cell">
        {!editing && (
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            icon="edit"
            aria-label={`Renomear ${category.name}`}
            onClick={() => {
              setName(category.name);
              setError(null);
              setEditing(true);
            }}
          />
        )}
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          icon="trash"
          aria-label={`Excluir ${category.name}`}
          onClick={onDelete}
        />
      </div>
    </div>
  );
}

export function CategoryTable({ categories, onRename, onDelete }: CategoryTableProps) {
  return (
    <section className="cat-table" role="table" aria-label="Suas categorias">
      <div className="cat-head" role="row">
        <span role="columnheader">Nome</span>
        <span role="columnheader">Concluídas</span>
        <span role="columnheader">Atrasadas</span>
        <span role="columnheader">
          <span className="sr-only">Ações</span>
        </span>
      </div>
      {categories.map((category) => (
        <CategoryRow
          key={category.id}
          category={category}
          onRename={onRename}
          onDelete={() => onDelete(category)}
        />
      ))}
    </section>
  );
}
