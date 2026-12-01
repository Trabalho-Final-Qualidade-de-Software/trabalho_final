import type { User } from "../entities/User.js";

export interface NewUserData {
  name: string;
  email: string;
  passwordHash: string;
}

export interface IUserRepository {
  findById(id: number): User | null;
  findByEmail(email: string): User | null;
  create(data: NewUserData): User;
}
