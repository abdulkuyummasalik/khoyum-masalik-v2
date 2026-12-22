// src/components/Seo.jsx
import { useEffect } from "react";
import { Helmet } from "react-helmet";
import { useLocation } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";
import { imageUrl } from "../lib/image";

const DEFAULT_BASE_URL = "https://www.abdulkuyummasalik.my.id";
const DEFAULT_IMAGE_PATH = "/og-default.png";
const DEFAULT_TITLE = "Khoyum Masalik — Software Engineer";
const DEFAULT_DESCRIPTION =
  "Portofolio Khoyum Masalik, Software Engineer yang berfokus membangun aplikasi web modern, scalable, dan berkualitas tinggi.";
// Foto stok lama yang masih mungkin tersimpan di settings/seo (Firestore): diganti gambar brand lokal.
const LEGACY_STOCK_IMAGE = /photo-1498050108023/;

const SECTIONS = {
  projects: { name: "Proyek", path: "/projects" },
  gallery: { name: "Galeri", path: "/gallery" },
  blog: { name: "Blog", path: "/blog" },
};

const MAX_TITLE = 60;
const MAX_DESCRIPTION = 160;

function clip(text, max) {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:—-]+$/, "")}…`;
}

function toIso(value) {
  if (!value) return undefined;
  try {
    const d =
      typeof value.toDate === "function"
        ? value.toDate()
        : typeof value === "object" && value.seconds
          ? new Date(value.seconds * 1000)
          : new Date(value);
    return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
  } catch {
    return undefined;
  }
}

function absoluteUrl(url, baseUrl) {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  return `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
}

function itemImage(itemData) {
  if (!itemData) return undefined;
  return (
    itemData.image ||
    (Array.isArray(itemData.gallery) && itemData.gallery[0]) ||
    (Array.isArray(itemData.images) && itemData.images[0]) ||
    itemData.src ||
    undefined
  );
}

const Seo = ({
  pageKey,
  customTitle,
  customDescription,
  customImage,
  customKeywords,
  itemData,
  noindex = false,
}) => {
  const { seo: seoConfig } = useSettings();
  const location = useLocation();

  // Setelah Helmet mengambil alih, buang meta statis fallback dari index.html (hindari duplikat)
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      document.querySelectorAll("[data-static-seo]").forEach((el) => el.remove()),
    );
    return () => cancelAnimationFrame(id);
  }, []);

  const site = seoConfig?.site || {};
  const pageSeo = (seoConfig?.pages && seoConfig.pages[pageKey]) || {};
  const baseUrl = (site.url || DEFAULT_BASE_URL).replace(/\/$/, "");
  const siteName = site.name || DEFAULT_TITLE;

  const section = SECTIONS[pageKey];
  const isDetail = Boolean(section && itemData);
  const itemTitle = itemData && (itemData.title || itemData.alt);
  const itemDesc =
    itemData &&
    (itemData.summary || itemData.excerpt || itemData.description || itemData.desc ||
      (Array.isArray(itemData.overview) ? itemData.overview[0] : undefined));

  const rawTitle =
    customTitle ||
    (isDetail && itemTitle ? `${itemTitle} | Khoyum Masalik` : pageSeo.title) ||
    siteName;
  const title = clip(rawTitle, MAX_TITLE);
  const description = clip(
    customDescription || (isDetail && itemDesc) || pageSeo.description || site.description || DEFAULT_DESCRIPTION,
    MAX_DESCRIPTION,
  );

  const siteImage =
    site.defaultImage && !LEGACY_STOCK_IMAGE.test(site.defaultImage) ? site.defaultImage : DEFAULT_IMAGE_PATH;
  const rawImage = customImage || (isDetail && itemImage(itemData)) || pageSeo.image || siteImage;
  const image = absoluteUrl(
    /res\.cloudinary\.com|images\.unsplash\.com/.test(rawImage || "") ? imageUrl(rawImage, 1200) : rawImage,
    baseUrl,
  );

  const path = location.pathname.replace(/\/+$/, "") || "/";
  const url = `${baseUrl}${path === "/" ? "" : path}`;
  const keywords =
    customKeywords ||
    (isDetail && Array.isArray(itemData.tags) && itemData.tags.length ? itemData.tags : null) ||
    pageSeo.keywords || [
      "Khoyum Masalik",
      "Abdul Kuyum Masalik",
      "Software Engineer Indonesia",
      "React JS Developer",
      "Full-Stack Web Developer",
    ];

  const isArticle = pageKey === "blog" && isDetail;
  const robots = noindex
    ? "noindex, nofollow"
    : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

  // ── JSON-LD ───────────────────────────────────────────────────────────────
  const personId = `${baseUrl}/#person`;
  const websiteId = `${baseUrl}/#website`;
  const pageId = `${url}#webpage`;

  const graph = [
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: baseUrl,
      name: siteName,
      inLanguage: "id-ID",
      publisher: { "@id": personId },
    },
    {
      "@type": "Person",
      "@id": personId,
      name: "Khoyum Masalik",
      alternateName: "Abdul Kuyum Masalik",
      url: baseUrl,
      image: absoluteUrl("/km.webp", baseUrl),
      jobTitle: "Software Engineer",
      alumniOf: { "@type": "EducationalOrganization", name: "SMK Wikrama Bogor" },
      sameAs: ["https://github.com/abdulkuyummasalik", "https://www.linkedin.com/in/khoyummasalik"],
    },
  ];

  const webPage = {
    "@type": path === "/" ? "ProfilePage" : section && !isDetail ? "CollectionPage" : "WebPage",
    "@id": pageId,
    url,
    name: title,
    description,
    inLanguage: "id-ID",
    isPartOf: { "@id": websiteId },
    primaryImageOfPage: image ? { "@type": "ImageObject", url: image } : undefined,
  };
  if (path === "/") webPage.mainEntity = { "@id": personId };
  graph.push(webPage);

  if (section) {
    const crumbs = [{ name: "Beranda", url: baseUrl }, { name: section.name, url: `${baseUrl}${section.path}` }];
    if (isDetail) crumbs.push({ name: itemTitle || title, url });
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: crumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        item: c.url,
      })),
    });
    webPage.breadcrumb = { "@id": `${url}#breadcrumb` };
  }

  if (isDetail) {
    const common = {
      "@id": `${url}#item`,
      url,
      name: itemTitle || title,
      description,
      image: image ? [image] : undefined,
      author: { "@id": personId },
      inLanguage: "id-ID",
      mainEntityOfPage: { "@id": pageId },
    };
    if (pageKey === "projects") {
      graph.push({
        "@type": "SoftwareApplication",
        ...common,
        applicationCategory: "WebApplication",
        operatingSystem: "Web Browser",
        keywords: Array.isArray(itemData.tags) ? itemData.tags.join(", ") : undefined,
      });
    } else if (pageKey === "blog") {
      graph.push({
        "@type": "BlogPosting",
        ...common,
        headline: clip(itemTitle || title, 110),
        datePublished: toIso(itemData.createdAt || itemData.date),
        dateModified: toIso(itemData.updatedAt || itemData.createdAt || itemData.date),
        publisher: { "@id": personId },
        keywords: Array.isArray(itemData.tags) ? itemData.tags.join(", ") : undefined,
      });
    } else {
      graph.push({
        "@type": "CreativeWork",
        ...common,
        keywords: Array.isArray(itemData.tags) ? itemData.tags.join(", ") : undefined,
      });
    }
  }

  const jsonLd = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");

  return (
    <Helmet>
      <html lang="id" />
      <title>{title}</title>
      <link rel="canonical" href={url} />
      <meta name="title" content={title} />
      <meta name="description" content={description} />
      <meta name="author" content="Khoyum Masalik" />
      <meta name="robots" content={robots} />
      <meta name="theme-color" content="#0a0a0a" />
      <meta name="keywords" content={Array.isArray(keywords) ? keywords.join(", ") : keywords} />

      <meta property="og:type" content={isArticle ? "article" : "website"} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content={itemTitle || title} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:locale" content="id_ID" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:creator" content="@khoyum_28" />

      {!noindex && <script type="application/ld+json">{jsonLd}</script>}
    </Helmet>
  );
};

export default Seo;
