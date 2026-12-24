import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://localhost:3004", channel: "chrome" },
  webServer: {
    command: "npm run dev -- -p 3004",
    url: "http://localhost:3004",
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
