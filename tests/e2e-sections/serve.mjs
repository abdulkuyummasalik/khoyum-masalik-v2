// Menyiapkan satu skenario e2e: server Firestore tiruan → `next build` (data tiruan ikut ter-prerender seperti ISR di produksi)
// → `next start`. Dipanggil oleh playwright.sections.config.ts. Tidak menyentuh Firestore asli.
import { spawn, spawnSync } from "node:child_process";

const [port, mockPort, scenario] = process.argv.slice(2);
const env = {
  ...process.env,
  FIRESTORE_BASE_URL: `http://127.0.0.1:${mockPort}`,
  NEXT_DIST_DIR: `.next-e2e-${scenario}`,
  NEXT_PUBLIC_ENABLE_DATA_TOOLS: "",
};
const mock = spawn(process.execPath, ["tests/e2e-sections/mock-firestore.mjs", mockPort, scenario], { stdio: "inherit" });
const stop = () => { mock.kill(); if (app) app.kill(); };
let app;
process.on("SIGTERM", () => { stop(); process.exit(0); });
process.on("SIGINT", () => { stop(); process.exit(0); });

for (let i = 0; i < 50; i++) {
  try { if ((await fetch(`http://127.0.0.1:${mockPort}/__health`)).ok) break; } catch { /* menunggu */ }
  await new Promise((r) => setTimeout(r, 200));
}
const build = spawnSync("npx", ["next", "build"], { env, stdio: "inherit", shell: true });
if (build.status !== 0) { stop(); process.exit(build.status ?? 1); }
app = spawn("npx", ["next", "start", "-p", port], { env, stdio: "inherit", shell: true });
app.on("exit", (c) => { mock.kill(); process.exit(c ?? 0); });
