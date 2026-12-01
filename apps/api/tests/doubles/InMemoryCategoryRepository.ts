import { Category, type CategoryWithStatsDTO } from "../../src/domain/entities/Category.js";
import type {
  CategoryChanges,
  ICategoryRepository,
  NewCategoryData,
} from "../../src/domain/repositories/ICategoryRepository.js";

export class InMemoryCategoryRepository implements ICategoryRepository {
  private readonly items = new Map<number, Category>();
  private nextId = 1;

  listWithStats(userId: number): CategoryWithStatsDTO[] {
    return [...this.items.values()]
      .filter((c) => c.userId === userId)
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
      .map((c) => ({ ...c.toDTO(), taskCount: 0, doneCount: 0, overdueCount: 0 }));
  }

  findById(userId: number, id: number): Category | null {
    const category = this.items.get(id);
    return category && category.userId === userId ? category : null;
  }

  findByName(userId: number, name: string): Category | null {
    return [...this.items.values()].find((c) => c.userId === userId && c.hasSameNameAs(name)) ?? null;
  }

  create({ userId, name, color }: NewCategoryData): Category {
    const category = new Category({
      id: this.nextId++,
      userId,
      name,
      color,
      createdAt: new Date().toISOString(),
    });
    this.items.set(category.id, category);
    return category;
  }

  update(userId: number, id: number, changes: CategoryChanges): Category {
    const current = this.findById(userId, id);
    if (!current) throw new Error("categoria inexistente no fake");
    const dto = current.toDTO();
    const updated = new Category({
      id,
      userId,
      name: changes.name ?? dto.name,
      color: changes.color ?? dto.color,
      createdAt: dto.createdAt,
    });
    this.items.set(id, updated);
    return updated;
  }

  delete(userId: number, id: number): boolean {
    return this.findById(userId, id) ? this.items.delete(id) : false;
  }
}
