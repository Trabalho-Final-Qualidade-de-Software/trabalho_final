import type { Category, CategoryColor, CategoryWithStats } from "../types/api";
import type { HttpClient } from "./HttpClient";

export class CategoryApi {
  constructor(private readonly http: HttpClient) {}

  async list(): Promise<CategoryWithStats[]> {
    return (await this.http.get<{ categories: CategoryWithStats[] }>("/categories")).categories;
  }

  async create(name: string, color: CategoryColor): Promise<Category> {
    return (await this.http.post<{ category: Category }>("/categories", { name, color })).category;
  }

  async update(id: number, changes: { name?: string; color?: CategoryColor }): Promise<Category> {
    return (await this.http.patch<{ category: Category }>(`/categories/${id}`, changes)).category;
  }

  remove(id: number): Promise<void> {
    return this.http.delete(`/categories/${id}`);
  }
}
