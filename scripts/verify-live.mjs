// Bandingkan Firestore (baca-saja) dengan data proyek:  npm run verify:live
import { spawnSync } from "node:child_process";
const r = spawnSync("npx", ["vitest", "run", "tests/unit/live-verify.test.ts"], { stdio: "inherit", shell: true, env: { ...process.env, LIVE_VERIFY: "1" } });
process.exit(r.status ?? 1);
