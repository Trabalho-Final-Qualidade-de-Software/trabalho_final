import {
  Category,
  type CategoryColor,
  type CategoryWithStatsDTO,
} from "../../../domain/entities/Category.js";
import type {
  CategoryChanges,
  ICategoryRepository,
  NewCategoryData,
} from "../../../domain/repositories/ICategoryRepository.js";
import type { SqliteDatabase } from "../SqliteDatabase.js";

interface CategoryRow {
  id: number;
  user_id: number;
  name: string;
  color: CategoryColor;
  created_at: string;
}

interface CategoryStatsRow extends CategoryRow {
  task_count: number;
  done_count: number;
  overdue_count: number;
}

const COLUMNS = "id, user_id, name, color, created_at";

export class SqliteCategoryRepository implements ICategoryRepository {
  constructor(private readonly db: SqliteDatabase) {}

  listWithStats(userId: number, today: string): CategoryWithStatsDTO[] {
    const rows = this.db.connection
      .prepare(
        `SELECT c.id, c.user_id, c.name, c.color, c.created_at,
                COUNT(t.id) AS task_count,
                COALESCE(SUM(t.status = 'done'), 0) AS done_count,
                COALESCE(SUM(t.status = 'pending' AND t.due_date IS NOT NULL AND t.due_date < ?), 0) AS overdue_count
           FROM categories c
           LEFT JOIN tasks t ON t.category_id = c.id AND t.user_id = c.user_id
          WHERE c.user_id = ?
          GROUP BY c.id
          ORDER BY c.name COLLATE NOCASE`,
      )
      .all(today, userId) as unknown as CategoryStatsRow[];

    return rows.map((row) => ({
      ...this.toEntity(row).toDTO(),
      taskCount: Number(row.task_count),
      doneCount: Number(row.done_count),
      overdueCount: Number(row.overdue_count),
    }));
  }

  findById(userId: number, id: number): Category | null {
    const row = this.db.connection
      .prepare(`SELECT ${COLUMNS} FROM categories WHERE id = ? AND user_id = ?`)
      .get(id, userId);
    return row ? this.toEntity(row as unknown as CategoryRow) : null;
  }

  findByName(userId: number, name: string): Category | null {
    const row = this.db.connection
      .prepare(`SELECT ${COLUMNS} FROM categories WHERE user_id = ? AND name = ? COLLATE NOCASE`)
      .get(userId, name.trim());
    return row ? this.toEntity(row as unknown as CategoryRow) : null;
  }

  create({ userId, name, color }: NewCategoryData): Category {
    const row = this.db.connection
      .prepare(`INSERT INTO categories (user_id, name, color) VALUES (?, ?, ?) RETURNING ${COLUMNS}`)
      .get(userId, name, color);
    return this.toEntity(row as unknown as CategoryRow);
  }

  update(userId: number, id: number, changes: CategoryChanges): Category {
    const row = this.db.connection
      .prepare(
        `UPDATE categories
            SET name = COALESCE(?, name), color = COALESCE(?, color)
          WHERE id = ? AND user_id = ?
          RETURNING ${COLUMNS}`,
      )
      .get(changes.name ?? null, changes.color ?? null, id, userId);
    return this.toEntity(row as unknown as CategoryRow);
  }

  delete(userId: number, id: number): boolean {
    const result = this.db.connection
      .prepare("DELETE FROM categories WHERE id = ? AND user_id = ?")
      .run(id, userId);
    return Number(result.changes) > 0;
  }

  private toEntity(row: CategoryRow): Category {
    return new Category({
      id: row.id,
      userId: row.user_id,
      name: row.name,
      color: row.color,
      createdAt: row.created_at,
    });
  }
}
