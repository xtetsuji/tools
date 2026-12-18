import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  use: { baseURL: "http://127.0.0.1:4173", browserName: "chromium" },
  webServer: {
    command: "pnpm exec serve dist -l 4173",
    port: 4173,
    reuseExistingServer: true,
  },
});
