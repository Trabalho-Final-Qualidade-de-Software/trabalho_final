import type { Express } from "express";
import request from "supertest";

let sequence = 0;

export interface SignedUpAgent {
  agent: ReturnType<typeof request.agent>;
  user: { id: number; name: string; email: string };
}

export async function signUp(app: Express, name = "Ana Souza"): Promise<SignedUpAgent> {
  sequence += 1;
  const agent = request.agent(app);
  const res = await agent
    .post("/api/auth/register")
    .send({ name, email: `usuario${sequence}-${Date.now()}@exemplo.com`, password: "Senha123" })
    .expect(201);
  return { agent, user: res.body.user };
}
