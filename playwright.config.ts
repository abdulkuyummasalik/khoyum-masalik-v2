import { defineConfig } from "@playwright/test";

const PORT = 4310;
const external = process.env.E2E_BASE_URL;

/**
 * Smoke test e2e. Semua tes bersifat baca-saja (tidak menulis ke Firestore, tidak login).
 * Lokal: `npm run build` lalu `npm run test:e2e` (memakai Google Chrome terpasang).
 * Atau arahkan ke server lain: E2E_BASE_URL=https://preview-url npm run test:e2e
 * CI: `npx playwright install --with-deps chromium` lebih dulu.
 */
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 45_000,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: external ?? `http://localhost:${PORT}`,
    channel: process.env.CI ? undefined : "chrome",
    trace: "retain-on-failure",
  },
  webServer: external
    ? undefined
    : { command: `npm run start -- -p ${PORT}`, url: `http://localhost:${PORT}`, reuseExistingServer: true, timeout: 90_000 },
});
