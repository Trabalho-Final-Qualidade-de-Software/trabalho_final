import jwt from "jsonwebtoken";
import { describe, expect, it } from "vitest";
import { JwtTokenService } from "../../../src/infrastructure/security/JwtTokenService.js";

const SECRET = "segredo-de-teste-com-pelo-menos-32-caracteres!!";

describe("JwtTokenService (sem dublês: classe pura)", () => {
  const service = new JwtTokenService(SECRET, 3600);

  it("assina e verifica o id do usuário", () => {
    const token = service.sign({ userId: 42 });
    expect(service.verify(token)).toEqual({ userId: 42 });
  });

  it("recusa token assinado com outro segredo (401 INVALID_TOKEN)", () => {
    const forged = new JwtTokenService("outro-segredo-qualquer-com-32-caracteres!!", 3600).sign({
      userId: 1,
    });
    expect(() => service.verify(forged)).toThrowError(expect.objectContaining({ code: "INVALID_TOKEN" }));
  });

  it("recusa token expirado", () => {
    const expired = jwt.sign({}, SECRET, { subject: "1", expiresIn: -10, algorithm: "HS256" });
    expect(() => service.verify(expired)).toThrowError(expect.objectContaining({ statusCode: 401 }));
  });

  it("recusa o algoritmo 'none' (token sem assinatura)", () => {
    const unsigned = jwt.sign({ sub: "1" }, "", { algorithm: "none" });
    expect(() => service.verify(unsigned)).toThrowError(expect.objectContaining({ code: "INVALID_TOKEN" }));
  });
});
