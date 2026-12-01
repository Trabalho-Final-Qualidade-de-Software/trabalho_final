import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const API_URL = process.env.VITE_API_PROXY ?? "http://localhost:3333";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: { "/api": { target: API_URL, changeOrigin: false } },
  },
  preview: {
    port: 4173,
    proxy: { "/api": { target: API_URL, changeOrigin: false } },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
