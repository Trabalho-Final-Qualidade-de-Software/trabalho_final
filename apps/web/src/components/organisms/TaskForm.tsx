import { useState, type FormEvent } from "react";
import { describeOverdue } from "../../lib/format";
import type { Category, FieldErrors, Priority, TaskInput, TaskStatus } from "../../types/api";
import { Button, ButtonLink, Input, Select, Textarea } from "../atoms";
import { Alert, FormField, SegmentedControl } from "../molecules";

interface TaskFormProps {
  mode: "create" | "edit";
  initial: TaskInput;
  categories: Category[];
  today: string;
  submitting: boolean;
  error?: string | null;
  fieldErrors?: FieldErrors;
  cancelTo: string;
  onSubmit: (values: TaskInput) => void;
}

const PRIORITY_OPTIONS = [
  { value: "low", label: "Baixa" },
  { value: "medium", label: "Média" },
  { value: "high", label: "Alta" },
] as const;

const STATUS_OPTIONS = [
  { value: "pending", label: "Pendente" },
  { value: "done", label: "Concluída" },
] as const;

function validate(values: TaskInput): FieldErrors {
  const errors: FieldErrors = {};
  const title = values.title.trim();
  if (title.length < 3) errors.title = ["O título precisa ter pelo menos 3 caracteres."];
  else if (title.length > 120) errors.title = ["O título pode ter no máximo 120 caracteres."];
  if (values.description.length > 500)
    errors.description = ["A descrição pode ter no máximo 500 caracteres."];
  return errors;
}

export function TaskForm({
  mode,
  initial,
  categories,
  today,
  submitting,
  error,
  fieldErrors = {},
  cancelTo,
  onSubmit,
}: TaskFormProps) {
  const [values, setValues] = useState<TaskInput>(initial);
  const [localErrors, setLocalErrors] = useState<FieldErrors>({});
  const errors = { ...fieldErrors, ...localErrors };
  const first = (field: string) => errors[field]?.[0];

  const set = <K extends keyof TaskInput>(key: K, value: TaskInput[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (localErrors[key]) setLocalErrors(({ [key]: _removed, ...rest }) => rest);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const found = validate(values);
    setLocalErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit({ ...values, title: values.title.trim(), description: values.description.trim() });
  };

  const overdueNote =
    values.dueDate && values.status !== "done" && values.dueDate < today
      ? describeOverdue(values.dueDate, today)
      : "";
  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form
      className="form"
      noValidate
      onSubmit={handleSubmit}
      aria-label={mode === "create" ? "Nova tarefa" : "Editar tarefa"}
    >
      {error && <Alert>{error}</Alert>}
      {!error && hasErrors && <Alert>Corrija o campo destacado para salvar.</Alert>}

      <div className="form-grid">
        <FormField className="span-2" label="Título" error={first("title")}>
          {(field) => (
            <Input
              {...field}
              autoFocus={mode === "create"}
              placeholder="O que precisa ser feito?"
              maxLength={120}
              value={values.title}
              onChange={(e) => set("title", e.target.value)}
            />
          )}
        </FormField>

        <FormField className="span-2" label="Descrição" optional error={first("description")}>
          {(field) => (
            <Textarea
              {...field}
              maxLength={500}
              value={values.description}
              onChange={(e) => set("description", e.target.value)}
            />
          )}
        </FormField>

        <FormField label="Categoria" error={first("categoryId")}>
          {(field) => (
            <Select
              {...field}
              value={values.categoryId ?? ""}
              onChange={(e) => set("categoryId", e.target.value === "" ? null : Number(e.target.value))}
            >
              <option value="">Sem categoria</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          )}
        </FormField>

        <FormField label="Prazo" optional error={first("dueDate") ?? (overdueNote || undefined)}>
          {(field) => (
            <Input
              {...field}
              type="date"
              value={values.dueDate ?? ""}
              onChange={(e) => set("dueDate", e.target.value === "" ? null : e.target.value)}
            />
          )}
        </FormField>

        <SegmentedControl<Priority>
          legend="Prioridade"
          options={PRIORITY_OPTIONS}
          value={values.priority}
          onChange={(priority) => set("priority", priority)}
        />

        {mode === "edit" && (
          <SegmentedControl<TaskStatus>
            legend="Status"
            options={STATUS_OPTIONS}
            value={values.status ?? "pending"}
            onChange={(status) => set("status", status)}
          />
        )}
      </div>

      <div className="form__actions">
        <ButtonLink to={cancelTo} variant="secondary">
          Cancelar
        </ButtonLink>
        <Button type="submit" variant="primary" loading={submitting}>
          {mode === "create" ? "Criar tarefa" : "Salvar"}
        </Button>
      </div>
    </form>
  );
}
