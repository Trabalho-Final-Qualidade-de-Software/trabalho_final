import { expect, test } from "@playwright/test";
import { evidence, uniqueUser } from "./support/fixtures";

test("caminho crítico: do cadastro à exclusão de uma tarefa", async ({ page }, testInfo) => {
  const user = uniqueUser();
  const shot = (name: string) => evidence(page, name, (n) => testInfo.outputPath(n));

  await test.step("acessar o app sem sessão leva ao login", async () => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: "Entrar" })).toBeVisible();
  });

  await test.step("criar conta", async () => {
    await page.getByRole("link", { name: "Criar conta" }).click();
    await page.getByLabel("Nome").fill(user.name);
    await page.getByLabel("E-mail").fill(user.email);
    await page.getByLabel("Senha", { exact: true }).fill(user.password);
    await shot("01-cadastro");
    await page.getByRole("button", { name: "Criar conta" }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { name: "Visão geral" })).toBeVisible();
    await expect(page.getByText("Nenhuma tarefa ainda")).toBeVisible();
    await shot("02-painel-vazio");
  });

  await test.step("criar a categoria Faculdade", async () => {
    await page
      .getByRole("navigation", { name: "Principal" })
      .getByRole("link", { name: "Categorias" })
      .click();
    await page.getByLabel("Nova categoria").fill("Faculdade");
    await page.getByRole("radio", { name: "Azul" }).check();
    await page.getByRole("button", { name: "Adicionar" }).click();

    await expect(page.getByTestId("category-row").filter({ hasText: "Faculdade" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Atalhos de categorias" })).toContainText("Faculdade");
    await shot("03-categoria-criada");
  });

  await test.step("criar uma tarefa de prioridade alta com prazo vencido", async () => {
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Tarefas" }).click();
    await page.getByRole("link", { name: "Nova tarefa" }).first().click();
    await expect(page.getByRole("heading", { name: "Nova tarefa" })).toBeVisible();

    await page.getByLabel("Título").fill("Entregar relatório de testes");
    await page.getByLabel(/Descrição/).fill("Evidências do Playwright e tabela de mapeamento");
    await page.getByLabel("Categoria", { exact: true }).selectOption({ label: "Faculdade" });
    await page.getByLabel(/Prazo/).fill("2020-01-10");
    await page.getByRole("radio", { name: "Alta" }).check();
    await shot("04-formulario-tarefa");
    await page.getByRole("button", { name: "Criar tarefa" }).click();
  });

  const row = page.getByTestId("task-row").filter({ hasText: "Entregar relatório de testes" });

  await test.step("a tarefa aparece na lista e no resumo como atrasada", async () => {
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText("Tarefa criada.")).toBeVisible();
    await expect(row).toContainText("Faculdade");
    await expect(row).toContainText("Alta");
    await expect(row).toContainText("(atrasada)");

    const summary = page.getByRole("region", { name: "Resumo" });
    await expect(summary).toContainText("Atrasadas1");
    await expect(summary).toContainText("0%");
    await shot("05-painel-com-tarefa");
  });

  await test.step("concluir a tarefa", async () => {
    await page.getByRole("checkbox", { name: "Concluir: Entregar relatório de testes" }).click();
    await expect(page.getByRole("checkbox", { name: "Reabrir: Entregar relatório de testes" })).toBeChecked();
    await expect(page.getByText("Tarefa concluída.")).toBeVisible();
    await expect(page.getByRole("region", { name: "Resumo" })).toContainText("100%");
    await shot("06-tarefa-concluida");
  });

  await test.step("editar o título e reabrir pelo formulário", async () => {
    await page.getByRole("link", { name: "Editar: Entregar relatório de testes" }).click();
    await expect(page.getByRole("heading", { name: "Editar tarefa" })).toBeVisible();
    await page.getByLabel("Título").fill("Entregar relatório final");
    await page.getByRole("radio", { name: "Pendente" }).check();
    await page.getByRole("button", { name: "Salvar" }).click();

    await expect(page.getByText("Tarefa salva.")).toBeVisible();
    await expect(
      page.getByRole("checkbox", { name: "Concluir: Entregar relatório final" }),
    ).not.toBeChecked();
  });

  await test.step("excluir com confirmação", async () => {
    await page.getByRole("button", { name: "Excluir: Entregar relatório final" }).click();
    const dialog = page.getByRole("alertdialog", { name: "Excluir tarefa" });
    await expect(dialog).toBeVisible();
    await shot("07-confirmar-exclusao");
    await dialog.getByRole("button", { name: "Excluir" }).click();

    await expect(page.getByText("Tarefa excluída.")).toBeVisible();
    await expect(page.getByText("Nenhuma tarefa ainda")).toBeVisible();
  });

  await test.step("sair encerra a sessão", async () => {
    await page.getByRole("button", { name: "Sair" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.goto("/categorias");
    await expect(page).toHaveURL(/\/login$/);
    await shot("08-apos-sair");
  });
});
