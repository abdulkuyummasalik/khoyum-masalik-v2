// scripts/generate-sitemap.js
// Menghasilkan sitemap.xml (lastmod + image sitemap) dan robots.txt dari data Firebase Firestore saat build.
// Dilengkapi timeout, paginasi, dan fallback (jika Firestore gagal, hanya URL statis yang dibuat).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseFirestoreValue } from "../shared/firestore.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || "portfolio-khoyum-masalik";
const BASE_URL = "https://www.abdulkuyummasalik.my.id";

const xmlEscape = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const toDay = (v) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().split("T")[0];
};

// Kumpulkan URL gambar (string http/https) dari field gambar umum
function collectImages(fields) {
  const out = new Set();
  const add = (v) => {
    if (typeof v === "string" && /^https?:\/\//i.test(v)) out.add(v);
  };
  for (const key of ["image", "src", "cover"]) add(parseFirestoreValue(fields[key]));
  for (const key of ["gallery", "images"]) {
    const arr = parseFirestoreValue(fields[key]);
    if (Array.isArray(arr)) arr.forEach(add);
  }
  return [...out].slice(0, 10); // batas sitemap gambar per URL: 1000, ambil secukupnya
}

async function fetchCollection(collectionName) {
  const items = [];
  let pageToken = "";
  try {
    for (let page = 0; page < 10; page++) {
      const url =
        `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/${collectionName}?pageSize=100` +
        (pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : "");
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (!response.ok) break;
      const data = await response.json();
      for (const doc of data.documents || []) {
        const fields = doc.fields || {};
        const slug = parseFirestoreValue(fields.slug);
        if (!slug) continue;
        // lastmod: updatedAt -> createdAt -> waktu update dokumen Firestore (akurat)
        const lastmod =
          toDay(parseFirestoreValue(fields.updatedAt)) ||
          toDay(parseFirestoreValue(fields.createdAt)) ||
          toDay(doc.updateTime) ||
          toDay(doc.createTime);
        items.push({ slug, lastmod, images: collectImages(fields) });
      }
      pageToken = data.nextPageToken;
      if (!pageToken) break;
    }
  } catch (error) {
    console.warn(`[Timeout/Error] Gagal membaca koleksi ${collectionName} untuk sitemap:`, error.message);
  }
  return items;
}

const latest = (items) =>
  items.map((i) => i.lastmod).filter(Boolean).sort().slice(-1)[0] || null;

async function generateSitemap() {
  console.log("⚡ Mulai menghasilkan sitemap.xml & robots.txt dari Firebase Firestore...");

  const [projects, blogs, galleries] = await Promise.all([
    fetchCollection("projects"),
    fetchCollection("blog"),
    fetchCollection("gallery"),
  ]);

  const today = new Date().toISOString().split("T")[0];
  const all = [...projects, ...blogs, ...galleries];

  const urls = [
    { loc: "/", priority: "1.0", changefreq: "weekly", lastmod: latest(all) || today, images: [`${BASE_URL}/og-default.png`] },
    { loc: "/projects", priority: "0.9", changefreq: "weekly", lastmod: latest(projects) || today },
    { loc: "/gallery", priority: "0.8", changefreq: "weekly", lastmod: latest(galleries) || today },
    { loc: "/blog", priority: "0.8", changefreq: "weekly", lastmod: latest(blogs) || today },
    ...projects.map((i) => ({ loc: `/projects/${i.slug}`, priority: "0.8", changefreq: "monthly", lastmod: i.lastmod || today, images: i.images })),
    ...blogs.map((i) => ({ loc: `/blog/${i.slug}`, priority: "0.7", changefreq: "monthly", lastmod: i.lastmod || today, images: i.images })),
    ...galleries.map((i) => ({ loc: `/gallery/${i.slug}`, priority: "0.6", changefreq: "monthly", lastmod: i.lastmod || today, images: i.images })),
  ];

  const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map(
    (u) => `  <url>
    <loc>${xmlEscape(BASE_URL + (u.loc === "/" ? "/" : u.loc))}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${(u.images || [])
      .map((img) => `\n    <image:image>\n      <image:loc>${xmlEscape(img)}</image:loc>\n    </image:image>`)
      .join("")}
  </url>`,
  )
  .join("\n")}
</urlset>
`;

  const robotsContent = `# www.robotstxt.org/
User-agent: *
Allow: /
Disallow: /admin
Disallow: /login

Sitemap: ${BASE_URL}/sitemap.xml
`;

  const distDir = path.resolve(__dirname, "../dist");
  const publicDir = path.resolve(__dirname, "../public");
  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
  if (!fs.existsSync(distDir)) fs.mkdirSync(distDir, { recursive: true });

  fs.writeFileSync(path.join(publicDir, "sitemap.xml"), xmlContent, "utf-8");
  fs.writeFileSync(path.join(publicDir, "robots.txt"), robotsContent, "utf-8");
  fs.writeFileSync(path.join(distDir, "sitemap.xml"), xmlContent, "utf-8");
  fs.writeFileSync(path.join(distDir, "robots.txt"), robotsContent, "utf-8");

  console.log(`✅ Berhasil membuat sitemap.xml dengan ${urls.length} URL (Statis & Dinamis, + image sitemap).`);
  console.log("✅ Berhasil membuat file robots.txt.");
}

generateSitemap().catch((err) => {
  console.error("Gagal menghasilkan sitemap:", err);
  process.exit(1);
});
