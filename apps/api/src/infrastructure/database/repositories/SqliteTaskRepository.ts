import type { SQLInputValue } from "node:sqlite";
import { Task } from "../../../domain/entities/Task.js";
import type {
  ITaskRepository,
  NewTaskData,
  TaskFilters,
} from "../../../domain/repositories/ITaskRepository.js";
import type { Priority } from "../../../domain/value-objects/Priority.js";
import type { TaskStatus } from "../../../domain/value-objects/TaskStatus.js";
import type { SqliteDatabase } from "../SqliteDatabase.js";

interface TaskRow {
  id: number;
  user_id: number;
  category_id: number | null;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  due_date: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

const COLUMNS =
  "id, user_id, category_id, title, description, priority, status, due_date, completed_at, created_at, updated_at";

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

export class SqliteTaskRepository implements ITaskRepository {
  constructor(private readonly db: SqliteDatabase) {}

  findMany(userId: number, filters: TaskFilters = {}): Task[] {
    const where = ["user_id = ?"];
    const params: SQLInputValue[] = [userId];

    if (filters.status) {
      where.push("status = ?");
      params.push(filters.status);
    }
    if (filters.priority) {
      where.push("priority = ?");
      params.push(filters.priority);
    }
    if (filters.categoryId !== undefined) {
      where.push("category_id = ?");
      params.push(filters.categoryId);
    }
    if (filters.search) {
      where.push("title LIKE ? ESCAPE '\\'");
      params.push(`%${escapeLike(filters.search)}%`);
    }

    const rows = this.db.connection
      .prepare(`SELECT ${COLUMNS} FROM tasks WHERE ${where.join(" AND ")}`)
      .all(...params) as unknown as TaskRow[];
    return rows.map((row) => this.toEntity(row));
  }

  findById(userId: number, id: number): Task | null {
    const row = this.db.connection
      .prepare(`SELECT ${COLUMNS} FROM tasks WHERE id = ? AND user_id = ?`)
      .get(id, userId);
    return row ? this.toEntity(row as unknown as TaskRow) : null;
  }

  create(data: NewTaskData): Task {
    const row = this.db.connection
      .prepare(
        `INSERT INTO tasks (user_id, category_id, title, description, priority, due_date)
         VALUES (?, ?, ?, ?, ?, ?)
         RETURNING ${COLUMNS}`,
      )
      .get(data.userId, data.categoryId, data.title, data.description, data.priority, data.dueDate);
    return this.toEntity(row as unknown as TaskRow);
  }

  save(task: Task): Task {
    const t = task.snapshot();
    const row = this.db.connection
      .prepare(
        `UPDATE tasks
            SET category_id = ?, title = ?, description = ?, priority = ?, status = ?,
                due_date = ?, completed_at = ?, updated_at = ?
          WHERE id = ? AND user_id = ?
          RETURNING ${COLUMNS}`,
      )
      .get(
        t.categoryId,
        t.title,
        t.description,
        t.priority,
        t.status,
        t.dueDate,
        t.completedAt,
        t.updatedAt,
        t.id,
        t.userId,
      );
    return this.toEntity(row as unknown as TaskRow);
  }

  delete(userId: number, id: number): boolean {
    const result = this.db.connection
      .prepare("DELETE FROM tasks WHERE id = ? AND user_id = ?")
      .run(id, userId);
    return Number(result.changes) > 0;
  }

  private toEntity(row: TaskRow): Task {
    return new Task({
      id: row.id,
      userId: row.user_id,
      categoryId: row.category_id,
      title: row.title,
      description: row.description,
      priority: row.priority,
      status: row.status,
      dueDate: row.due_date,
      completedAt: row.completed_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });
  }
}
