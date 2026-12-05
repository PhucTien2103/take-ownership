import { defineConfig } from "@playwright/test";
import path from "path";

export default defineConfig({
  testDir: "./",
  timeout: 60_000,
  use: {
    baseURL: "http://localhost:5173",
    channel: "chrome",
  },
  webServer: [
    {
      command: "uv run uvicorn backend.app.main:app --port 8000",
      url: "http://localhost:8000/api/products",
      reuseExistingServer: true,
      timeout: 30_000,
      cwd: path.join(__dirname, ".."),
      env: { DB_PATH: path.join(__dirname, "../data/e2e-shop.db") },
    },
    {
      command: "npm run dev --workspace=frontend",
      url: "http://localhost:5173",
      reuseExistingServer: true,
      timeout: 30_000,
      cwd: path.join(__dirname, ".."),
    },
  ],
});
