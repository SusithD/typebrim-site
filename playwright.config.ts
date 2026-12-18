import { defineConfig } from "@playwright/test";
const baseURL =
  "http://127.0.0.1:7493" +
  (process.env.NEXT_PUBLIC_BASE_PATH ?? "/typebrim-site") +
  "/";
export default defineConfig({
  testDir: "tests",
  workers: 1,
  webServer: { command: "node scripts/serve.mjs", url: baseURL },
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM },
    screenshot: "only-on-failure",
  },
});
