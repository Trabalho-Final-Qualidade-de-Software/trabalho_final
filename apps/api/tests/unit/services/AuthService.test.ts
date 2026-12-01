import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthService } from "../../../src/application/services/AuthService.js";
import { User } from "../../../src/domain/entities/User.js";
import { ConflictError, UnauthorizedError } from "../../../src/domain/errors/AppError.js";
import type { IPasswordHasher } from "../../../src/domain/ports/IPasswordHasher.js";
import type { IUserRepository } from "../../../src/domain/repositories/IUserRepository.js";
import { JwtTokenService } from "../../../src/infrastructure/security/JwtTokenService.js";

const SECRET = "segredo-de-teste-com-pelo-menos-32-caracteres!!";

function makeUser(overrides: Partial<{ id: number; email: string; passwordHash: string }> = {}): User {
  return new User({
    id: overrides.id ?? 1,
    name: "Ana Souza",
    email: overrides.email ?? "ana@exemplo.com",
    passwordHash: overrides.passwordHash ?? "hash:Senha123",
    createdAt: "2026-12-01T10:00:00.000Z",
  });
}

function mockUserRepository() {
  return {
    findById: vi.fn<IUserRepository["findById"]>(),
    findByEmail: vi.fn<IUserRepository["findByEmail"]>(),
    create: vi.fn<IUserRepository["create"]>(),
  };
}

const stubHasher: IPasswordHasher = {
  hash: async (plain) => `hash:${plain}`,
  compare: async (plain, hash) => hash === `hash:${plain}`,
};

describe("AuthService (mock do IUserRepository, stub do IPasswordHasher, spy no JwtTokenService)", () => {
  let users: ReturnType<typeof mockUserRepository>;
  let tokens: JwtTokenService;
  let service: AuthService;

  beforeEach(() => {
    users = mockUserRepository();
    tokens = new JwtTokenService(SECRET, 3600);
    service = new AuthService(users, stubHasher, tokens);
  });

  describe("register", () => {
    it("normaliza o e-mail, guarda só o hash da senha e emite token (mock + spy)", async () => {
      users.findByEmail.mockReturnValue(null);
      users.create.mockImplementation((data) => makeUser({ id: 7, email: data.email }));
      const signSpy = vi.spyOn(tokens, "sign");

      const result = await service.register({
        name: "  Ana Souza ",
        email: "  ANA@Exemplo.com ",
        password: "Senha123",
      });

      expect(users.findByEmail).toHaveBeenCalledWith("ana@exemplo.com");
      expect(users.create).toHaveBeenCalledWith({
        name: "Ana Souza",
        email: "ana@exemplo.com",
        passwordHash: "hash:Senha123",
      });
      expect(signSpy).toHaveBeenCalledWith({ userId: 7 });
      expect(tokens.verify(result.token)).toEqual({ userId: 7 });
      expect(result.user).not.toHaveProperty("passwordHash");
    });

    it("recusa e-mail já cadastrado com 409 EMAIL_TAKEN e não cria usuário (mock)", async () => {
      users.findByEmail.mockReturnValue(makeUser());

      await expect(
        service.register({ name: "Ana", email: "ana@exemplo.com", password: "Senha123" }),
      ).rejects.toMatchObject({ statusCode: 409, code: "EMAIL_TAKEN" });
      await expect(
        service.register({ name: "Ana", email: "ana@exemplo.com", password: "Senha123" }),
      ).rejects.toBeInstanceOf(ConflictError);
      expect(users.create).not.toHaveBeenCalled();
    });
  });

  describe("login", () => {
    it("entra com e-mail e senha corretos (stub do hasher) e emite token", async () => {
      users.findByEmail.mockReturnValue(makeUser({ id: 3 }));
      const signSpy = vi.spyOn(tokens, "sign");

      const result = await service.login({ email: "Ana@Exemplo.com", password: "Senha123" });

      expect(result.user.id).toBe(3);
      expect(signSpy).toHaveBeenCalledOnce();
    });

    it("senha errada lança 401 INVALID_CREDENTIALS e não emite token", async () => {
      users.findByEmail.mockReturnValue(makeUser());
      const signSpy = vi.spyOn(tokens, "sign");

      const attempt = service.login({ email: "ana@exemplo.com", password: "errada999" });

      await expect(attempt).rejects.toBeInstanceOf(UnauthorizedError);
      await expect(attempt).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
      expect(signSpy).not.toHaveBeenCalled();
    });

    it("e-mail inexistente dá o mesmo erro e ainda compara a senha (sem revelar quais e-mails existem)", async () => {
      users.findByEmail.mockReturnValue(null);
      const compareSpy = vi.spyOn(stubHasher, "compare");

      await expect(
        service.login({ email: "ninguem@exemplo.com", password: "Senha123" }),
      ).rejects.toMatchObject({
        code: "INVALID_CREDENTIALS",
        message: "E-mail ou senha inválidos.",
      });
      expect(compareSpy).toHaveBeenCalledOnce();
      compareSpy.mockRestore();
    });
  });
});
