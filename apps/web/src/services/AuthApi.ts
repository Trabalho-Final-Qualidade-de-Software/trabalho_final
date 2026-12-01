import type { User } from "../types/api";
import type { HttpClient } from "./HttpClient";

export class AuthApi {
  constructor(private readonly http: HttpClient) {}

  async me(): Promise<User> {
    return (await this.http.get<{ user: User }>("/auth/me")).user;
  }

  async login(email: string, password: string): Promise<User> {
    return (await this.http.post<{ user: User }>("/auth/login", { email, password })).user;
  }

  async register(name: string, email: string, password: string): Promise<User> {
    return (await this.http.post<{ user: User }>("/auth/register", { name, email, password })).user;
  }

  async logout(): Promise<void> {
    await this.http.post("/auth/logout");
  }
}
