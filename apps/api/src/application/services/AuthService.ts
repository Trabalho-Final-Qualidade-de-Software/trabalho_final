import type { PublicUser } from "../../domain/entities/User.js";
import { ConflictError, UnauthorizedError } from "../../domain/errors/AppError.js";
import type { IPasswordHasher } from "../../domain/ports/IPasswordHasher.js";
import type { ITokenService } from "../../domain/ports/ITokenService.js";
import type { IUserRepository } from "../../domain/repositories/IUserRepository.js";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  user: PublicUser;
  token: string;
}

export class AuthService {
  private timingDummyHash: Promise<string> | null = null;

  constructor(
    private readonly users: IUserRepository,
    private readonly hasher: IPasswordHasher,
    private readonly tokens: ITokenService,
  ) {}

  async register({ name, email, password }: RegisterInput): Promise<AuthResult> {
    const normalizedEmail = email.trim().toLowerCase();
    if (this.users.findByEmail(normalizedEmail)) {
      throw new ConflictError("EMAIL_TAKEN", "Já existe uma conta com este e-mail.", {
        email: ["Já existe uma conta com este e-mail."],
      });
    }

    const passwordHash = await this.hasher.hash(password);
    const user = this.users.create({ name: name.trim(), email: normalizedEmail, passwordHash });
    return { user: user.toPublic(), token: this.tokens.sign({ userId: user.id }) };
  }

  async login({ email, password }: LoginInput): Promise<AuthResult> {
    const user = this.users.findByEmail(email.trim().toLowerCase());
    const hash = user?.passwordHash ?? (await (this.timingDummyHash ??= this.hasher.hash("timing-dummy-0")));
    const passwordMatches = await this.hasher.compare(password, hash);

    if (!user || !passwordMatches) {
      throw new UnauthorizedError("INVALID_CREDENTIALS", "E-mail ou senha inválidos.");
    }

    return { user: user.toPublic(), token: this.tokens.sign({ userId: user.id }) };
  }

  getProfile(userId: number): PublicUser {
    const user = this.users.findById(userId);
    if (!user) {
      throw new UnauthorizedError("INVALID_TOKEN", "Sua sessão expirou. Entre novamente.");
    }
    return user.toPublic();
  }
}
