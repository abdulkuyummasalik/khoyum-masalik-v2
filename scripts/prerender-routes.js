// scripts/prerender-routes.js
// Prerender ringan (tanpa mengubah arsitektur CSR): setelah `vite build`, buat HTML statis untuk
// /projects, /gallery, /blog berisi <title>, meta description, canonical, OG/Twitter, JSON-LD BreadcrumbList,
// dan <noscript> berisi daftar tautan item. Aplikasi React tetap dimuat seperti biasa (createRoot).
// Item detail (/projects/:slug dst.) tetap dinamis: dilayani SPA / api/og-meta untuk bot.
// Jika Firestore tidak terjangkau, memakai teks bawaan dari src/datas/seo.js — build tidak gagal.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseFirestoreDoc } from "../shared/firestore.js";
import { seoConfig as fallbackSeo } from "../src/datas/seo.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, "../dist");
const PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || "portfolio-khoyum-masalik";
const BASE_URL = "https://www.abdulkuyummasalik.my.id";
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

const ROUTES = [
  { key: "projects", path: "/projects", name: "Proyek", collection: "projects", titleField: "title" },
  { key: "gallery", path: "/gallery", name: "Galeri", collection: "gallery", titleField: "alt" },
  { key: "blog", path: "/blog", name: "Blog", collection: "blog", titleField: "title" },
];

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const clip = (t, max) => {
  const s = String(t || "").replace(/\s+/g, " ").trim();
  return s.length <= max ? s : `${s.slice(0, max - 1).replace(/[\s,.;:—-]+$/, "")}…`;
};

async function getJson(url) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 5000);
  try {
    const r = await fetch(url, { signal: c.signal });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

async function listItems(route) {
  const data = await getJson(`${FS}/${route.collection}?pageSize=100`);
  return (data?.documents || [])
    .map((d) => parseFirestoreDoc(d))
    .filter((d) => d && d.slug && (d[route.titleField] || d.title))
    .map((d) => ({ slug: d.slug, title: d[route.titleField] || d.title }));
}

// Ganti nilai atribut content pada tag meta/link yang cocok
function setMeta(html, selectorRe, value) {
  return html.replace(selectorRe, (m, pre, post) => `${pre}${esc(value)}${post}`);
}

async function main() {
  const indexPath = path.join(DIST, "index.html");
  if (!fs.existsSync(indexPath)) {
    console.warn("[prerender] dist/index.html tidak ada; dilewati.");
    return;
  }
  const template = fs.readFileSync(indexPath, "utf-8");
  const remote = parseFirestoreDoc(await getJson(`${FS}/settings/seo`));
  const seo = remote?.pages ? remote : fallbackSeo;

  for (const route of ROUTES) {
    const page = (seo.pages && seo.pages[route.key]) || fallbackSeo.pages[route.key] || {};
    const title = clip(page.title || `${route.name} — Khoyum Masalik`, 60);
    const description = clip(page.description || fallbackSeo.pages[route.key]?.description, 160);
    const url = `${BASE_URL}${route.path}`;
    const items = await listItems(route);

    let html = template;
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
    html = setMeta(html, /(<meta[^>]*name="description"[^>]*content=")[^"]*(")/, description);
    html = setMeta(html, /(<meta[^>]*property="og:title"[^>]*content=")[^"]*(")/, title);
    html = setMeta(html, /(<meta[^>]*property="og:description"[^>]*content=")[^"]*(")/, description);
    html = setMeta(html, /(<meta[^>]*property="og:url"[^>]*content=")[^"]*(")/, url);
    html = setMeta(html, /(<meta[^>]*name="twitter:title"[^>]*content=")[^"]*(")/, title);
    html = setMeta(html, /(<meta[^>]*name="twitter:description"[^>]*content=")[^"]*(")/, description);
    html = setMeta(html, /(<meta[^>]*name="twitter:url"[^>]*content=")[^"]*(")/, url);
    html = setMeta(html, /(<link[^>]*rel="canonical"[^>]*href=")[^"]*(")/, url);

    const ld = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Beranda", item: BASE_URL },
            { "@type": "ListItem", position: 2, name: route.name, item: url },
          ],
        },
      ],
    };
    const jsonLd = `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`;
    html = html.replace("</head>", `  ${jsonLd}\n</head>`);

    const list = items
      .map((i) => `<li><a href="${route.path}/${encodeURIComponent(i.slug)}">${esc(i.title)}</a></li>`)
      .join("");
    html = html.replace(
      /<noscript>[\s\S]*?<\/noscript>/,
      `<noscript><main><h1>${esc(route.name)} — Khoyum Masalik</h1><p>${esc(description)}</p>${list ? `<ul>${list}</ul>` : ""}<p><a href="/">Beranda</a></p></main></noscript>`,
    );

    const outDir = path.join(DIST, route.path);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "index.html"), html, "utf-8");
    console.log(`✅ Prerender ${route.path} (${items.length} item)`);
  }
}

main().catch((e) => {
  console.warn("[prerender] gagal, dilewati:", e.message);
});
