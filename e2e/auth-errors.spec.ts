import { expect, test } from "@playwright/test";
import { evidence, registerViaApi, uniqueUser } from "./support/fixtures";

test.describe("Fluxos de erro de autenticação", () => {
  test("login com senha errada mostra o alerta e continua na tela de login", async ({
    page,
    browser,
  }, testInfo) => {
    const setup = await browser.newPage();
    const user = await registerViaApi(setup, uniqueUser());
    await setup.close();

    await page.goto("/login");
    await page.getByLabel("E-mail").fill(user.email);
    await page.getByLabel("Senha", { exact: true }).fill("SenhaErrada9");
    await page.getByRole("button", { name: "Entrar" }).click();

    const alert = page.getByRole("alert");
    await expect(alert).toHaveText("E-mail ou senha inválidos.");
    await expect(page).toHaveURL(/\/login$/);
    await evidence(page, "login-senha-errada", (n) => testInfo.outputPath(n));

    await page.getByLabel("Senha", { exact: true }).fill(user.password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByRole("heading", { name: "Visão geral" })).toBeVisible();
  });

  test("rota privada sem sessão redireciona para o login e volta ao destino depois de entrar", async ({
    page,
    browser,
  }, testInfo) => {
    const setup = await browser.newPage();
    const user = await registerViaApi(setup, uniqueUser());
    await setup.close();

    await page.goto("/categorias");
    await expect(page).toHaveURL(/\/login$/);
    await evidence(page, "rota-privada-sem-sessao", (n) => testInfo.outputPath(n));

    await page.getByLabel("E-mail").fill(user.email);
    await page.getByLabel("Senha", { exact: true }).fill(user.password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/categorias$/);
  });

  test("cadastro com e-mail já usado mostra o erro e com senha fraca mostra a regra", async ({
    page,
    browser,
  }, testInfo) => {
    const setup = await browser.newPage();
    const existing = await registerViaApi(setup, uniqueUser());
    await setup.close();

    await page.goto("/cadastro");
    await page.getByLabel("Nome").fill("Outra Pessoa");
    await page.getByLabel("E-mail").fill(existing.email);
    await page.getByLabel("Senha", { exact: true }).fill("abc");
    await page.getByRole("button", { name: "Criar conta" }).click();
    await expect(page.getByText("A senha precisa ter pelo menos 8 caracteres.")).toBeVisible();
    await expect(page.getByLabel("Senha", { exact: true })).toHaveAttribute("aria-invalid", "true");

    await page.getByLabel("Senha", { exact: true }).fill("Senha123");
    await page.getByRole("button", { name: "Criar conta" }).click();
    await expect(page.getByRole("alert")).toHaveText("Já existe uma conta com este e-mail.");
    await expect(page).toHaveURL(/\/cadastro$/);
    await evidence(page, "cadastro-email-duplicado", (n) => testInfo.outputPath(n));
  });
});
