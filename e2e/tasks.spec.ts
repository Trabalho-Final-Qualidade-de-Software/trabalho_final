import { expect, test } from "@playwright/test";
import { createCategoryViaApi, createTaskViaApi, evidence, registerViaApi } from "./support/fixtures";

test.describe("Tarefas: validação, filtros e categorias", () => {
  test.beforeEach(async ({ page }) => {
    await registerViaApi(page);
  });

  test("título curto mostra o erro no campo e não cria a tarefa", async ({ page }, testInfo) => {
    await page.goto("/tarefas/nova");
    await page.getByLabel("Título").fill("Re");
    await page.getByRole("button", { name: "Criar tarefa" }).click();

    const title = page.getByLabel("Título");
    await expect(title).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("O título precisa ter pelo menos 3 caracteres.")).toBeVisible();
    await expect(page.getByRole("alert")).toHaveText("Corrija o campo destacado para salvar.");
    await expect(page).toHaveURL(/\/tarefas\/nova$/);
    await evidence(page, "titulo-curto", (n) => testInfo.outputPath(n));

    const response = await page.request.get("/api/tasks");
    expect((await response.json()).tasks).toHaveLength(0);
  });

  test("abas, busca e filtros reduzem a lista e o filtro fica na URL", async ({ page }, testInfo) => {
    const trabalho = await createCategoryViaApi(page, "Trabalho", "sky");
    await createTaskViaApi(page, { title: "Configurar Playwright", priority: "high", categoryId: trabalho });
    await createTaskViaApi(page, { title: "Revisar testes unitários", priority: "low" });
    const feita = await createTaskViaApi(page, { title: "Montar diagrama", priority: "medium" });
    await page.request.patch(`/api/tasks/${feita}`, { data: { status: "done" } });

    await page.goto("/");
    const rows = page.getByTestId("task-row");
    await expect(rows).toHaveCount(3);
    await expect(page.getByRole("tab", { name: /Pendentes/ })).toContainText("2");

    await page.getByRole("tab", { name: /Concluídas/ }).click();
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText("Montar diagrama");
    await expect(page).toHaveURL(/status=done/);

    await page.getByRole("tab", { name: /Todas/ }).click();
    await page.getByRole("searchbox", { name: "Buscar tarefas" }).fill("playwright");
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText("Configurar Playwright");

    await page.getByRole("searchbox", { name: "Buscar tarefas" }).fill("");
    await page.getByLabel("Filtrar por prioridade").selectOption("low");
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText("Revisar testes unitários");

    await page.getByLabel("Filtrar por prioridade").selectOption("high");
    await page.getByLabel("Filtrar por categoria").selectOption({ label: "Trabalho" });
    await expect(rows).toHaveCount(1);
    await evidence(page, "filtros", (n) => testInfo.outputPath(n));

    await page.getByLabel("Filtrar por prioridade").selectOption("low");
    await expect(page.getByText("Nenhuma tarefa encontrada")).toBeVisible();
    await page.getByRole("button", { name: "Limpar filtros" }).click();
    await expect(rows).toHaveCount(3);
  });

  test("excluir categoria mantém a tarefa, agora sem categoria; nome repetido é recusado", async ({
    page,
  }, testInfo) => {
    const pessoal = await createCategoryViaApi(page, "Pessoal", "green");
    await createTaskViaApi(page, { title: "Pagar conta de luz", categoryId: pessoal });

    await page.goto("/categorias");
    await page.getByLabel("Nova categoria").fill("pessoal");
    await page.getByRole("button", { name: "Adicionar" }).click();
    await expect(page.getByText("Já existe uma categoria com esse nome.")).toBeVisible();

    await page.getByRole("button", { name: "Excluir Pessoal" }).click();
    const dialog = page.getByRole("alertdialog", { name: "Excluir categoria" });
    await expect(dialog).toContainText("1 tarefa fica sem categoria.");
    await dialog.getByRole("button", { name: "Excluir" }).click();
    await expect(page.getByText("Nenhuma categoria")).toBeVisible();
    await evidence(page, "categoria-excluida", (n) => testInfo.outputPath(n));

    await page.goto("/");
    const row = page.getByTestId("task-row").filter({ hasText: "Pagar conta de luz" });
    await expect(row).toBeVisible();
    await expect(row).not.toContainText("Pessoal");
  });
});
