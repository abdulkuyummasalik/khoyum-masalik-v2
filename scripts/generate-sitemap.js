// scripts/generate-sitemap.js
// Skrip otomatis generate sitemap.xml dan robots.txt dari data Firebase Firestore saat proses build Vite
// Dilengkapi proteksi Timeout dan pemantapan format tanggal ISO standar

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || "portfolio-khoyum-masalik";
const BASE_URL = "https://www.abdulkuyummasalik.my.id";

function parseFirestoreValue(field) {
  if (!field) return null;
  if (field.stringValue !== undefined) return field.stringValue;
  if (field.integerValue !== undefined) return Number(field.integerValue);
  if (field.doubleValue !== undefined) return Number(field.doubleValue);
  if (field.booleanValue !== undefined) return field.booleanValue;
  if (field.arrayValue && field.arrayValue.values) {
    return field.arrayValue.values.map(parseFirestoreValue);
  }
  if (field.mapValue && field.mapValue.fields) {
    const obj = {};
    for (const [key, val] of Object.entries(field.mapValue.fields)) {
      obj[key] = parseFirestoreValue(val);
    }
    return obj;
  }
  return null;
}

async function fetchCollectionSlugs(collectionName) {
  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/${collectionName}?pageSize=100`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (!response.ok) return [];
    const data = await response.json();
    if (!data.documents) return [];
    return data.documents
      .map((doc) => {
        const fields = doc.fields || {};
        const slug = parseFirestoreValue(fields.slug);
        const rawDate = parseFirestoreValue(fields.updatedAt) || parseFirestoreValue(fields.createdAt) || new Date().toISOString();
        const updatedAt = typeof rawDate === "string" ? rawDate.split("T")[0] : new Date().toISOString().split("T")[0];
        return slug ? { slug, updatedAt } : null;
      })
      .filter(Boolean);
  } catch (error) {
    clearTimeout(timeoutId);
    console.warn(`[Timeout/Error] Gagal membaca koleksi ${collectionName} untuk sitemap:`, error.message);
    return [];
  }
}

async function generateSitemap() {
  console.log("⚡ Mulai menghasilkan sitemap.xml & robots.txt dinamis dari Firebase Firestore...");

  // 1. URL Statis Utama
  const staticPages = [
    { url: "/", priority: "1.0", changefreq: "weekly" },
    { url: "/projects", priority: "0.9", changefreq: "weekly" },
    { url: "/gallery", priority: "0.8", changefreq: "weekly" },
    { url: "/blog", priority: "0.8", changefreq: "weekly" },
  ];

  // 2. Ambil URL Dinamis dari Firestore secara paralel dan aman dari hanging
  const [projects, blogs, galleries] = await Promise.all([
    fetchCollectionSlugs("projects"),
    fetchCollectionSlugs("blog"),
    fetchCollectionSlugs("gallery")
  ]);

  const dynamicUrls = [];

  projects.forEach((item) => {
    dynamicUrls.push({
      url: `/projects/${item.slug}`,
      priority: "0.8",
      changefreq: "monthly",
      lastmod: item.updatedAt
    });
  });

  blogs.forEach((item) => {
    dynamicUrls.push({
      url: `/blog/${item.slug}`,
      priority: "0.7",
      changefreq: "monthly",
      lastmod: item.updatedAt
    });
  });

  galleries.forEach((item) => {
    dynamicUrls.push({
      url: `/gallery/${item.slug}`,
      priority: "0.6",
      changefreq: "monthly",
      lastmod: item.updatedAt
    });
  });

  const allUrls = [...staticPages, ...dynamicUrls];
  const today = new Date().toISOString().split("T")[0];

  const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (item) => `  <url>
    <loc>${BASE_URL}${item.url}</loc>
    <lastmod>${item.lastmod || today}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  const robotsContent = `# www.robotstxt.org/
User-agent: *
Allow: /
Disallow: /admin
Disallow: /login

Sitemap: ${BASE_URL}/sitemap.xml
`;

  // Pastikan folder dist dan public ada
  const distDir = path.resolve(__dirname, "../dist");
  const publicDir = path.resolve(__dirname, "../public");

  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
  if (!fs.existsSync(distDir)) fs.mkdirSync(distDir, { recursive: true });

  // Tulis ke folder public & dist
  fs.writeFileSync(path.join(publicDir, "sitemap.xml"), xmlContent, "utf-8");
  fs.writeFileSync(path.join(publicDir, "robots.txt"), robotsContent, "utf-8");
  fs.writeFileSync(path.join(distDir, "sitemap.xml"), xmlContent, "utf-8");
  fs.writeFileSync(path.join(distDir, "robots.txt"), robotsContent, "utf-8");

  console.log(`✅ Berhasil membuat sitemap.xml dengan ${allUrls.length} URL (Statis & Dinamis).`);
  console.log("✅ Berhasil membuat file robots.txt.");
}

generateSitemap().catch((err) => {
  console.error("Gagal menghasilkan sitemap:", err);
  process.exit(1);
});
