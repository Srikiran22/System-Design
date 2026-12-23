import { defineConfig, devices } from "@playwright/test";

const externalBaseUrl = process.env["BASE_URL"];
const defaultBaseUrl = "http://127.0.0.1:8080";

/**
 * E2E server contract:
 * - Default (BASE_URL unset): Playwright launches the Vite dev server on 127.0.0.1:8080
 *   (matching vite.config.ts `server.port: 8080`). Locally, an existing server is reused.
 * - External (BASE_URL set): Playwright targets that URL directly without launching webServer.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env["CI"] ? 1 : 0,
  reporter: process.env["CI"] ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: externalBaseUrl ?? defaultBaseUrl,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  ...(externalBaseUrl
    ? {}
    : {
        webServer: {
          command: "npm run dev -- --host 127.0.0.1 --port 8080 --strictPort",
          url: defaultBaseUrl,
          reuseExistingServer: !process.env["CI"],
          timeout: 60_000,
        },
      }),
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 5"] },
    },
  ],
});
