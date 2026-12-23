// Validasi lokal JSON-LD: node scripts/jsonld-check.mjs [baseUrl] [path ...]
// Memeriksa: JSON valid, @id konsisten (satu @id = satu @type, host kanonik), tidak ada field kosong.
// Hanya membaca (GET). Contoh: node scripts/jsonld-check.mjs http://localhost:3000 / /blog /projects
import { pathToFileURL } from "node:url";

const CANON = "https://www.abdulkuyummasalik.my.id";
// Node global yang didefinisikan di beranda; halaman lain boleh merujuknya lewat { "@id": ... } (praktik umum entity graph).
const GLOBAL_IDS = new Set(["#website", "#person", "#profile", "#organization"].map((x) => `${CANON}/${x}`));

export function extractBlocks(html) {
  const out = [];
  const re = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(html))) out.push(m[1]);
  return out;
}

const walk = (v, path, fn) => {
  fn(v, path);
  if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`, fn));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`, fn);
};

/** @returns {string[]} daftar masalah (kosong = lolos) */
export function checkBlocks(rawBlocks) {
  const problems = [];
  const ids = new Map();
  rawBlocks.forEach((raw, bi) => {
    let data;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      problems.push(`blok #${bi + 1}: JSON tidak valid (${e.message})`);
      return;
    }
    for (const node of Array.isArray(data) ? data : [data]) {
      walk(node, `blok#${bi + 1}`, (v, path) => {
        if (v === null || v === "" || (Array.isArray(v) && v.length === 0) || (v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length === 0)) problems.push(`${path}: field kosong`);
        if (v && typeof v === "object" && !Array.isArray(v) && typeof v["@id"] === "string") {
          const id = v["@id"];
          if (!id.startsWith(CANON)) problems.push(`${path}: @id bukan host kanonik (${id})`);
          // Node penuh (punya @type) dengan @id yang sama harus bertipe sama; referensi { "@id" } saja boleh berulang.
          if (v["@type"]) {
            const t = JSON.stringify(v["@type"]);
            if (ids.has(id) && ids.get(id) !== t) problems.push(`${path}: @id ${id} dipakai untuk tipe berbeda`);
            ids.set(id, t);
          }
        }
        for (const [k, x] of Object.entries(v && typeof v === "object" ? v : {})) {
          if (["url", "image", "contentUrl", "item", "logo", "mainEntityOfPage"].includes(k) && typeof x === "string" && !/^https?:\/\//.test(x)) problems.push(`${path}.${k}: URL tidak absolut (${x})`);
          if (typeof x === "string" && /khoyummasalik\.(vercel\.app|my\.id)/.test(x)) problems.push(`${path}.${k}: memuat domain lama (${x})`);
        }
      });
    }
  });
  // Referensi { "@id": X } harus menunjuk node yang ada di antara blok.
  rawBlocks.forEach((raw) => {
    try {
      const data = JSON.parse(raw);
      for (const node of Array.isArray(data) ? data : [data])
        walk(node, "ref", (v) => {
          if (v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length === 1 && typeof v["@id"] === "string" && !ids.has(v["@id"]) && !GLOBAL_IDS.has(v["@id"])) problems.push(`referensi ke @id yang tidak ada: ${v["@id"]}`);
        });
    } catch { /* sudah dilaporkan */ }
  });
  return problems;
}

async function main() {
  const [base = "http://localhost:3000", ...paths] = process.argv.slice(2);
  const list = paths.length ? paths : ["/"];
  let bad = 0;
  for (const p of list) {
    const res = await fetch(new URL(p, base), { redirect: "manual" });
    const html = await res.text();
    const blocks = extractBlocks(html);
    const problems = res.status === 200 ? checkBlocks(blocks) : [`HTTP ${res.status}`];
    if (res.status === 200 && blocks.length === 0) problems.push("tidak ada JSON-LD");
    console.log(`${problems.length ? "GAGAL" : "OK   "} ${p} (${blocks.length} blok)`);
    problems.forEach((x) => console.log(`   - ${x}`));
    bad += problems.length;
  }
  process.exitCode = bad ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
