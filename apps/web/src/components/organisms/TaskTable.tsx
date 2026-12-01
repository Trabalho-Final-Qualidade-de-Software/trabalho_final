import { Link } from "react-router-dom";
import { cx } from "../../lib/cx";
import { formatDueDate } from "../../lib/format";
import type { Category, Task } from "../../types/api";
import { Button, Checkbox, Dot, Icon, PriorityIndicator } from "../atoms";

interface TaskTableProps {
  tasks: Task[];
  categoriesById: ReadonlyMap<number, Category>;
  today: string;
  busyIds?: ReadonlySet<number>;
  onToggle: (task: Task) => void;
  onDelete: (task: Task) => void;
}

function TaskRow({
  task,
  category,
  today,
  busy,
  onToggle,
  onDelete,
}: {
  task: Task;
  category: Category | undefined;
  today: string;
  busy: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const done = task.status === "done";
  return (
    <div className={cx("row", done && "row--done")} role="row" data-testid="task-row">
      <span role="cell">
        <Checkbox
          checked={done}
          disabled={busy}
          onChange={onToggle}
          aria-label={done ? `Reabrir: ${task.title}` : `Concluir: ${task.title}`}
        />
      </span>
      <div className="row__main" role="cell">
        <span className="row__title">{task.title}</span>
        {task.description && <span className="row__desc">{task.description}</span>}
      </div>
      <span className="row__cat" role="cell">
        {category ? (
          <>
            <Dot color={category.color} />
            <span>{category.name}</span>
          </>
        ) : (
          <span className="muted">—</span>
        )}
      </span>
      <span className="row__prio" role="cell">
        <PriorityIndicator priority={task.priority} />
      </span>
      <span className={cx("row__due", task.overdue && "row__due--overdue")} role="cell">
        {task.dueDate ? formatDueDate(task.dueDate, today) : <span className="muted">—</span>}
        {task.overdue && <span className="sr-only"> (atrasada)</span>}
      </span>
      <div className="row__actions" role="cell">
        <Link
          className="btn btn--ghost btn--icon btn--sm"
          to={`/tarefas/${task.id}`}
          aria-label={`Editar: ${task.title}`}
        >
          <Icon name="edit" />
        </Link>
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          icon="trash"
          aria-label={`Excluir: ${task.title}`}
          onClick={onDelete}
        />
      </div>
    </div>
  );
}

export function TaskTable({ tasks, categoriesById, today, busyIds, onToggle, onDelete }: TaskTableProps) {
  const pending = tasks.filter((t) => t.status === "pending");
  const done = tasks.filter((t) => t.status === "done");

  const renderRow = (task: Task) => (
    <TaskRow
      key={task.id}
      task={task}
      category={task.categoryId === null ? undefined : categoriesById.get(task.categoryId)}
      today={today}
      busy={busyIds?.has(task.id) ?? false}
      onToggle={() => onToggle(task)}
      onDelete={() => onDelete(task)}
    />
  );

  return (
    <div className="table" role="table" aria-label="Tarefas">
      <div className="table__head" role="row">
        <span role="columnheader">
          <span className="sr-only">Concluída</span>
        </span>
        <span role="columnheader">Tarefa</span>
        <span role="columnheader">Categoria</span>
        <span role="columnheader">Prioridade</span>
        <span role="columnheader">Prazo</span>
        <span role="columnheader">
          <span className="sr-only">Ações</span>
        </span>
      </div>
      {pending.map(renderRow)}
      {done.length > 0 && (
        <>
          <div className="table__group" role="row">
            <span role="cell">
              Concluídas · <span className="num">{done.length}</span>
            </span>
          </div>
          {done.map(renderRow)}
        </>
      )}
    </div>
  );
}
