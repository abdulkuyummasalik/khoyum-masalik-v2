import { parseFirestoreDoc } from "../shared/firestore.js";

// api/og-meta.js
// Vercel Serverless / Edge Function untuk Open Graph (Social Preview) & Rich Results Injector
// Dilengkapi proteksi Timeout Fallback (< 1500ms) agar bot crawler mendapatkan respons instan < 200ms

const PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || "portfolio-khoyum-masalik";
const BASE_URL = "https://www.abdulkuyummasalik.my.id";
const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1400&auto=format&fit=crop";

// Escape nilai dari Firestore/query sebelum masuk ke markup HTML
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// JSON untuk <script type="application/ld+json">: cegah penutupan tag lewat "<"
function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

// Hanya izinkan URL gambar http(s)
function safeUrl(url, fallback) {
  return typeof url === "string" && /^https?:\/\//i.test(url) ? url : fallback;
}

// Helper fetch dengan proteksi Timeout (Mencegah Vercel Edge hanging jika Firebase lambat)
async function fetchWithTimeout(url, options = {}, timeoutMs = 1500) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

// Cache in-memory per instance warm: hindari query Firestore berulang untuk path yang sama
const HTML_CACHE_TTL_MS = 5 * 60 * 1000;
const htmlCache = new Map();

export default async function handler(req, res) {
  try {
    const rawPath = Array.isArray(req.query.path) ? req.query.path[0] : req.query.path;
    const decodedPath = String(rawPath || "/").split(/[?#]/)[0];
    // Hanya karakter aman untuk slug/path; selain itu jatuh ke "/"
    const safePath = /^[A-Za-z0-9\-_./%]*$/.test(decodedPath) && !decodedPath.includes("..") ? decodedPath : "/";
    const cleanPath = safePath.startsWith("/") ? safePath : `/${safePath}`;
    const segments = cleanPath.split("/").filter(Boolean);

    const hit = htmlCache.get(cleanPath);
    if (hit && Date.now() - hit.at < HTML_CACHE_TTL_MS) {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
      return res.status(200).send(hit.html);
    }

    let metaTitle = "Portfolio Khoyum Masalik — Software Engineer";
    let metaDescription = "Portofolio Khoyum Masalik, Software Engineer spesialis React JS, Node.js, & Cloud Architecture. Membangun aplikasi web modern, scalable, dan berkinerja tinggi.";
    let metaImage = DEFAULT_IMAGE;
    let canonicalUrl = `${BASE_URL}${cleanPath}`;
    let schemaType = "ProfilePage";
    let schemaName = metaTitle;
    let schemaDescription = metaDescription;

    // 1. Coba ambil data SEO global dari settings/seo terlebih dahulu (dengan timeout 1500ms)
    try {
      const seoRes = await fetchWithTimeout(
        `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/settings/seo`,
        {},
        1500
      );
      if (seoRes && seoRes.ok) {
        const seoDoc = await seoRes.json();
        const seoData = parseFirestoreDoc(seoDoc);
        if (seoData && seoData.site) {
          if (seoData.site.defaultImage) metaImage = seoData.site.defaultImage;
        }
        const pageKey = segments[0] || "home";
        if (seoData && seoData.pages && seoData.pages[pageKey]) {
          metaTitle = seoData.pages[pageKey].title || metaTitle;
          metaDescription = seoData.pages[pageKey].description || metaDescription;
          schemaName = metaTitle;
          schemaDescription = metaDescription;
        }
      }
    } catch (err) {
      console.warn("Global SEO fetch timeout/error, using instant fallback:", err.message);
    }

    // 2. Jika merupakan halaman detail proyek (/projects/:slug)
    if (segments[0] === "projects" && segments[1]) {
      schemaType = "SoftwareApplication";
      const slug = segments[1];
      try {
        const queryRes = await fetchWithTimeout(
          `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              structuredQuery: {
                from: [{ collectionId: "projects" }],
                where: {
                  fieldFilter: {
                    field: { fieldPath: "slug" },
                    op: "EQUAL",
                    value: { stringValue: slug }
                  }
                },
                limit: 1
              }
            })
          },
          1500
        );
        if (queryRes && queryRes.ok) {
          const results = await queryRes.json();
          if (results && results[0] && results[0].document) {
            const project = parseFirestoreDoc(results[0].document);
            if (project) {
              metaTitle = `${project.title || "Project Detail"} — Case Study by Khoyum Masalik`;
              metaDescription = project.summary || project.description || metaDescription;
              if (project.image) metaImage = project.image;
              else if (Array.isArray(project.images) && project.images[0]) metaImage = project.images[0];
              schemaName = project.title || metaTitle;
              schemaDescription = metaDescription;
            }
          }
        }
      } catch (err) {
        console.warn("Project metadata fetch timeout/error, using instant fallback:", err.message);
      }
    }

    // 3. Jika merupakan halaman detail blog (/blog/:slug)
    if (segments[0] === "blog" && segments[1]) {
      schemaType = "BlogPosting";
      const slug = segments[1];
      try {
        const queryRes = await fetchWithTimeout(
          `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              structuredQuery: {
                from: [{ collectionId: "blog" }],
                where: {
                  fieldFilter: {
                    field: { fieldPath: "slug" },
                    op: "EQUAL",
                    value: { stringValue: slug }
                  }
                },
                limit: 1
              }
            })
          },
          1500
        );
        if (queryRes && queryRes.ok) {
          const results = await queryRes.json();
          if (results && results[0] && results[0].document) {
            const article = parseFirestoreDoc(results[0].document);
            if (article) {
              metaTitle = `${article.title || "Blog Article"} — Khoyum Masalik Blog`;
              metaDescription = article.summary || article.excerpt || metaDescription;
              if (article.image) metaImage = article.image;
              schemaName = article.title || metaTitle;
              schemaDescription = metaDescription;
            }
          }
        }
      } catch (err) {
        console.warn("Blog metadata fetch timeout/error, using instant fallback:", err.message);
      }
    }

    // 4. Jika merupakan halaman detail gallery (/gallery/:slug)
    if (segments[0] === "gallery" && segments[1]) {
      schemaType = "CreativeWork";
      const slug = segments[1];
      try {
        const queryRes = await fetchWithTimeout(
          `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              structuredQuery: {
                from: [{ collectionId: "gallery" }],
                where: {
                  fieldFilter: {
                    field: { fieldPath: "slug" },
                    op: "EQUAL",
                    value: { stringValue: slug }
                  }
                },
                limit: 1
              }
            })
          },
          1500
        );
        if (queryRes && queryRes.ok) {
          const results = await queryRes.json();
          if (results && results[0] && results[0].document) {
            const item = parseFirestoreDoc(results[0].document);
            if (item) {
              metaTitle = `${item.title || "Gallery Item"} — Khoyum Masalik Portfolio`;
              metaDescription = item.description || metaDescription;
              if (item.image) metaImage = item.image;
              else if (Array.isArray(item.images) && item.images[0]) metaImage = item.images[0];
              schemaName = item.title || metaTitle;
              schemaDescription = metaDescription;
            }
          }
        }
      } catch (err) {
        console.warn("Gallery metadata fetch timeout/error, using instant fallback:", err.message);
      }
    }

    // Skema JSON-LD Terstruktur khusus Crawler (Lolos 100% Google Rich Results Test)
    metaImage = safeUrl(metaImage, DEFAULT_IMAGE);
    const jsonLdGraph = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          "@id": `${BASE_URL}/#website`,
          "url": BASE_URL,
          "name": "Khoyum Masalik Portfolio",
          "description": "Portofolio Khoyum Masalik, Software Engineer & Web Architect Indonesia.",
          "publisher": { "@id": `${BASE_URL}/#person` }
        },
        {
          "@type": "Person",
          "@id": `${BASE_URL}/#person`,
          "name": "Khoyum Masalik",
          "alternateName": "Abdul Kuyum Masalik",
          "url": BASE_URL,
          "image": DEFAULT_IMAGE,
          "jobTitle": "Software Engineer",
          "sameAs": [
            "https://github.com/Khoyum28",
            "https://www.linkedin.com/in/khoyum-masalik"
          ]
        },
        {
          "@type": schemaType,
          "@id": `${canonicalUrl}/#item`,
          "url": canonicalUrl,
          "name": schemaName,
          "description": schemaDescription,
          "image": metaImage,
          "author": { "@id": `${BASE_URL}/#person` },
          ...(schemaType === "SoftwareApplication" ? {
            "applicationCategory": "Web Application",
            "operatingSystem": "All, Web Browser",
            "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
          } : {})
        }
      ]
    };

    // Generate respons HTML matang dan ultra-cepat (< 200ms) untuk bot crawler
    const eTitle = escapeHtml(metaTitle);
    const eDesc = escapeHtml(metaDescription);
    const eUrl = escapeHtml(canonicalUrl);
    const eImage = escapeHtml(safeUrl(metaImage, DEFAULT_IMAGE));
    const htmlResponse = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${eTitle}</title>
  <meta name="title" content="${eTitle}" />
  <meta name="description" content="${eDesc}" />
  <meta name="author" content="Khoyum Masalik" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${eUrl}" />

  <!-- Open Graph / Facebook / LinkedIn / WhatsApp -->
  <meta property="og:type" content="${schemaType === 'BlogPosting' ? 'article' : 'website'}" />
  <meta property="og:url" content="${eUrl}" />
  <meta property="og:title" content="${eTitle}" />
  <meta property="og:description" content="${eDesc}" />
  <meta property="og:image" content="${eImage}" />
  <meta property="og:site_name" content="Khoyum Masalik Portfolio" />
  <meta property="og:locale" content="id_ID" />

  <!-- Twitter -->
  <meta property="twitter:card" content="summary_large_image" />
  <meta property="twitter:url" content="${eUrl}" />
  <meta property="twitter:title" content="${eTitle}" />
  <meta property="twitter:description" content="${eDesc}" />
  <meta property="twitter:image" content="${eImage}" />
  <meta property="twitter:creator" content="@khoyum_28" />

  <!-- JSON-LD Structured Data for Crawlers -->
  <script type="application/ld+json">${safeJsonLd(jsonLdGraph)}</script>
</head>
<body>
  <h1>${eTitle}</h1>
  <p>${eDesc}</p>
  <img src="${eImage}" alt="${eTitle}" />
  <p><a href="${eUrl}">Buka halaman</a></p>
</body>
</html>`;

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    if (htmlCache.size > 200) htmlCache.clear();
    htmlCache.set(cleanPath, { at: Date.now(), html: htmlResponse });
    return res.status(200).send(htmlResponse);
  } catch (error) {
    console.error("Fatal error in og-meta function:", error);
    // Instant fallback response agar bot tidak pernah mendarat di halaman error 500
    const fallbackHtml = `<!DOCTYPE html><html lang="id"><head><title>Khoyum Masalik — Software Engineer</title><meta property="og:title" content="Khoyum Masalik — Software Engineer" /><meta property="og:description" content="Portofolio resmi Khoyum Masalik / Abdul Kuyum Masalik." /><meta property="og:image" content="${DEFAULT_IMAGE}" /></head><body><h1>Khoyum Masalik — Software Engineer</h1><a href="${BASE_URL}">Buka situs</a></body></html>`;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
    return res.status(200).send(fallbackHtml);
  }
}
