import { rmSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const API_PORT = 3334;
const WEB_PORT = 5174;

if (!process.env.TEST_WORKER_INDEX) {
  rmSync("e2e/.data", { recursive: true, force: true });
}

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./e2e/evidencias",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  expect: { timeout: 7_000 },
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    video: "on",
    screenshot: "on",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 820 } } },
  ],
  webServer: [
    {
      command: "npm run start:e2e -w @afazer/api",
      url: `http://localhost:${API_PORT}/api/health`,
      env: {
        PORT: String(API_PORT),
        DATABASE_PATH: "../../e2e/.data/e2e.sqlite",
        BCRYPT_ROUNDS: "4",
        SEED_DEMO_DATA: "false",
        CORS_ORIGIN: `http://localhost:${WEB_PORT}`,
      },
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: "npm run dev:e2e -w @afazer/web",
      url: `http://localhost:${WEB_PORT}`,
      env: { VITE_API_PROXY: `http://localhost:${API_PORT}` },
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
