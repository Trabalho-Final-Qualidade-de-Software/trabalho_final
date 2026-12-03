import { expect, test } from "@playwright/test";
import { evidence, registerViaApi } from "./support/fixtures";

const DARK_BG = "rgb(22, 21, 28)"; // --nb-night
const LIGHT_BG = "rgb(255, 246, 229)"; // --nb-cream

test.describe("Tema claro/escuro", () => {
  test("no login, alterna o tema e mantém a escolha depois de recarregar", async ({ page }, testInfo) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/login");

    const html = page.locator("html");
    const body = page.locator("body");

    await expect(html).toHaveAttribute("data-theme", "dark");
    await expect(body).toHaveCSS("background-color", DARK_BG);
    await evidence(page, "login-tema-escuro", (n) => testInfo.outputPath(n));

    await page.getByRole("button", { name: "Ativar tema claro" }).click();
    await expect(html).toHaveAttribute("data-theme", "light");
    await expect(body).toHaveCSS("background-color", LIGHT_BG);
    await evidence(page, "login-tema-claro", (n) => testInfo.outputPath(n));

    // A escolha vence a preferência do sistema, mesmo depois de recarregar.
    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "light");
    await expect(page.getByRole("button", { name: "Ativar tema escuro" })).toBeVisible();
  });

  test("sem escolha salva, segue o tema do sistema operacional", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/login");

    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.locator("body")).toHaveCSS("background-color", LIGHT_BG);
  });

  test("dentro do sistema, o botão da sidebar troca o tema e a escolha vale em outras páginas", async ({
    page,
  }, testInfo) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await registerViaApi(page);
    await page.goto("/");

    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "dark");

    await page.getByRole("button", { name: "Ativar tema claro" }).click();
    await expect(html).toHaveAttribute("data-theme", "light");
    await evidence(page, "painel-tema-claro", (n) => testInfo.outputPath(n));

    await page.getByRole("link", { name: "Categorias" }).first().click();
    await expect(page).toHaveURL(/\/categorias$/);
    await expect(html).toHaveAttribute("data-theme", "light");
  });
});
