import jwt from "jsonwebtoken";
import { UnauthorizedError } from "../../domain/errors/AppError.js";
import type { ITokenService, TokenPayload } from "../../domain/ports/ITokenService.js";

export class JwtTokenService implements ITokenService {
  constructor(
    private readonly secret: string,
    private readonly expiresInSeconds: number,
  ) {}

  sign({ userId }: TokenPayload): string {
    return jwt.sign({}, this.secret, {
      subject: String(userId),
      expiresIn: this.expiresInSeconds,
      algorithm: "HS256",
    });
  }

  verify(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, this.secret, { algorithms: ["HS256"] });
      const userId = typeof decoded === "object" ? Number(decoded.sub) : Number.NaN;
      if (!Number.isInteger(userId) || userId <= 0) throw new Error("sub inválido");
      return { userId };
    } catch {
      throw new UnauthorizedError("INVALID_TOKEN", "Sua sessão expirou. Entre novamente.");
    }
  }
}
