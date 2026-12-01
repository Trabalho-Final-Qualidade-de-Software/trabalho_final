import type { Category, CategoryColor, CategoryWithStatsDTO } from "../entities/Category.js";

export interface NewCategoryData {
  userId: number;
  name: string;
  color: CategoryColor;
}

export interface CategoryChanges {
  name?: string;
  color?: CategoryColor;
}

export interface ICategoryRepository {
  listWithStats(userId: number, today: string): CategoryWithStatsDTO[];
  findById(userId: number, id: number): Category | null;
  findByName(userId: number, name: string): Category | null;
  create(data: NewCategoryData): Category;
  update(userId: number, id: number, changes: CategoryChanges): Category;
  delete(userId: number, id: number): boolean;
}
