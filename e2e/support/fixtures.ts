import { expect, type Page } from "@playwright/test";

export interface TestUser {
  name: string;
  email: string;
  password: string;
}

export function uniqueUser(name = "Ana Souza"): TestUser {
  const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return { name, email: `e2e.${suffix}@exemplo.com`, password: "Senha123" };
}

export async function registerViaApi(page: Page, user: TestUser = uniqueUser()): Promise<TestUser> {
  const response = await page.request.post("/api/auth/register", { data: user });
  expect(response.status(), "cadastro pela API").toBe(201);
  return user;
}

export async function createCategoryViaApi(page: Page, name: string, color = "blue"): Promise<number> {
  const response = await page.request.post("/api/categories", { data: { name, color } });
  expect(response.status(), `categoria ${name}`).toBe(201);
  return (await response.json()).category.id as number;
}

export async function createTaskViaApi(
  page: Page,
  data: { title: string; priority?: string; dueDate?: string; categoryId?: number; description?: string },
): Promise<number> {
  const response = await page.request.post("/api/tasks", { data });
  expect(response.status(), `tarefa ${data.title}`).toBe(201);
  return (await response.json()).task.id as number;
}

export async function evidence(
  page: Page,
  name: string,
  outputPath: (name: string) => string,
): Promise<void> {
  await page.screenshot({ path: outputPath(`${name}.png`), fullPage: true });
}
