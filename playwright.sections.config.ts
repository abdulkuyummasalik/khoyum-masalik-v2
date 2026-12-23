import { defineConfig } from "@playwright/test";

/**
 * e2e sinkronisasi section/published/urutan. Memakai server Firestore TIRUAN lokal (tests/e2e-sections/mock-firestore.mjs),
 * jadi tidak menyentuh Firestore asli. Dua skenario: "inactive" (beberapa section/halaman dimatikan) dan "empty" (tanpa data).
 * Tiap skenario membangun salinan situs sendiri (.next-e2e-*), jadi tidak perlu `npm run build` lebih dulu (±2–3 menit).
 */
const server = (port: number, mock: number, scenario: string) => ({
  command: `node tests/e2e-sections/serve.mjs ${port} ${mock} ${scenario}`,
  url: `http://localhost:${port}`,
  reuseExistingServer: true,
  timeout: 420_000,
});

export default defineConfig({
  testDir: "tests/e2e-sections",
  timeout: 45_000,
  workers: 1,
  reporter: [["list"]],
  use: { channel: process.env.CI ? undefined : "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "inactive", testMatch: /inactive\.spec\.ts/, use: { baseURL: "http://localhost:4311" } },
    { name: "empty", testMatch: /empty\.spec\.ts/, use: { baseURL: "http://localhost:4314" } },
  ],
  webServer: [server(4311, 4312, "inactive"), server(4314, 4313, "empty")],
});
