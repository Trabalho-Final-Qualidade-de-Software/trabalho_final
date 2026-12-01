export const CATEGORY_COLORS = ["blue", "sky", "green", "amber", "rose", "violet", "slate"] as const;
export type CategoryColor = (typeof CATEGORY_COLORS)[number];

export interface CategoryProps {
  id: number;
  userId: number;
  name: string;
  color: CategoryColor;
  createdAt: string;
}

export interface CategoryStats {
  taskCount: number;
  doneCount: number;
  overdueCount: number;
}

export interface CategoryDTO {
  id: number;
  name: string;
  color: CategoryColor;
  createdAt: string;
}

export type CategoryWithStatsDTO = CategoryDTO & CategoryStats;

export class Category {
  constructor(private readonly props: CategoryProps) {}

  get id(): number {
    return this.props.id;
  }

  get userId(): number {
    return this.props.userId;
  }

  get name(): string {
    return this.props.name;
  }

  hasSameNameAs(name: string): boolean {
    return this.props.name.trim().toLocaleLowerCase("pt-BR") === name.trim().toLocaleLowerCase("pt-BR");
  }

  toDTO(): CategoryDTO {
    const { id, name, color, createdAt } = this.props;
    return { id, name, color, createdAt };
  }
}
