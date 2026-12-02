import { PRIORITY_LABEL } from "../../lib/format";
import { PRIORITIES, type Category, type Priority } from "../../types/api";
import { Select } from "../atoms";
import { SearchInput, Tabs } from "../molecules";

export type StatusFilter = "all" | "pending" | "done";

export interface ToolbarState {
  status: StatusFilter;
  search: string;
  priority: Priority | "";
  categoryId: number | "";
}

interface TaskToolbarProps {
  value: ToolbarState;
  counts: Record<StatusFilter, number>;
  categories: Category[];
  /** Recebe só o campo alterado; quem usa junta com o estado mais recente. */
  onChange: (patch: Partial<ToolbarState>) => void;
}

export function TaskToolbar({ value, counts, categories, onChange }: TaskToolbarProps) {
  const set = <K extends keyof ToolbarState>(key: K, v: ToolbarState[K]) =>
    onChange({ [key]: v } as Partial<ToolbarState>);

  return (
    <div className="toolbar" role="search">
      <Tabs
        label="Status"
        value={value.status}
        onChange={(status) => set("status", status)}
        options={[
          { value: "all", label: "Todas", count: counts.all },
          { value: "pending", label: "Pendentes", count: counts.pending },
          { value: "done", label: "Concluídas", count: counts.done },
        ]}
      />
      <span className="toolbar__spacer" />
      <SearchInput label="Buscar tarefas" value={value.search} onChange={(search) => set("search", search)} />
      <label>
        <span className="sr-only">Filtrar por prioridade</span>
        <Select
          size="sm"
          value={value.priority}
          onChange={(e) => set("priority", e.target.value as Priority | "")}
        >
          <option value="">Prioridade</option>
          {[...PRIORITIES].reverse().map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABEL[p]}
            </option>
          ))}
        </Select>
      </label>
      <label>
        <span className="sr-only">Filtrar por categoria</span>
        <Select
          size="sm"
          value={value.categoryId}
          onChange={(e) => set("categoryId", e.target.value === "" ? "" : Number(e.target.value))}
        >
          <option value="">Categoria</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </label>
    </div>
  );
}
