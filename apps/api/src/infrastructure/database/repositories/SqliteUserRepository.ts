import { User } from "../../../domain/entities/User.js";
import type { IUserRepository, NewUserData } from "../../../domain/repositories/IUserRepository.js";
import type { SqliteDatabase } from "../SqliteDatabase.js";

interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
}

const COLUMNS = "id, name, email, password_hash, created_at";

export class SqliteUserRepository implements IUserRepository {
  constructor(private readonly db: SqliteDatabase) {}

  findById(id: number): User | null {
    const row = this.db.connection.prepare(`SELECT ${COLUMNS} FROM users WHERE id = ?`).get(id);
    return row ? this.toEntity(row as unknown as UserRow) : null;
  }

  findByEmail(email: string): User | null {
    const row = this.db.connection.prepare(`SELECT ${COLUMNS} FROM users WHERE email = ?`).get(email);
    return row ? this.toEntity(row as unknown as UserRow) : null;
  }

  create({ name, email, passwordHash }: NewUserData): User {
    const row = this.db.connection
      .prepare(`INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?) RETURNING ${COLUMNS}`)
      .get(name, email, passwordHash);
    return this.toEntity(row as unknown as UserRow);
  }

  private toEntity(row: UserRow): User {
    return new User({
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.password_hash,
      createdAt: row.created_at,
    });
  }
}
