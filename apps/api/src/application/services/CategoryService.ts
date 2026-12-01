import type { CategoryColor, CategoryDTO, CategoryWithStatsDTO } from "../../domain/entities/Category.js";
import { ConflictError, NotFoundError } from "../../domain/errors/AppError.js";
import type { IClock } from "../../domain/ports/IClock.js";
import type { CategoryChanges, ICategoryRepository } from "../../domain/repositories/ICategoryRepository.js";

export interface CategoryInput {
  name: string;
  color: CategoryColor;
}

export class CategoryService {
  constructor(
    private readonly categories: ICategoryRepository,
    private readonly clock: IClock,
  ) {}

  list(userId: number): CategoryWithStatsDTO[] {
    return this.categories.listWithStats(userId, this.clock.today());
  }

  create(userId: number, input: CategoryInput): CategoryDTO {
    const name = input.name.trim();
    this.ensureNameIsFree(userId, name);
    return this.categories.create({ userId, name, color: input.color }).toDTO();
  }

  update(userId: number, id: number, changes: CategoryChanges): CategoryDTO {
    const current = this.getOwned(userId, id);
    const name = changes.name?.trim();
    if (name !== undefined && !current.hasSameNameAs(name)) {
      this.ensureNameIsFree(userId, name);
    }
    const update: CategoryChanges = {};
    if (name !== undefined) update.name = name;
    if (changes.color !== undefined) update.color = changes.color;
    return this.categories.update(userId, id, update).toDTO();
  }

  delete(userId: number, id: number): void {
    this.getOwned(userId, id);
    this.categories.delete(userId, id);
  }

  private getOwned(userId: number, id: number) {
    const category = this.categories.findById(userId, id);
    if (!category) {
      throw new NotFoundError("CATEGORY_NOT_FOUND", "Categoria não encontrada.");
    }
    return category;
  }

  private ensureNameIsFree(userId: number, name: string): void {
    if (this.categories.findByName(userId, name)) {
      throw new ConflictError("CATEGORY_NAME_TAKEN", "Já existe uma categoria com esse nome.", {
        name: ["Já existe uma categoria com esse nome."],
      });
    }
  }
}
