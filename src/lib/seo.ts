import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { truncate } from "@/lib/format";

/** Metadata per halaman: title (≤ ~60), description (≤ 160), canonical, OG, Twitter. */
export function pageMetadata(o: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
}): Metadata {
  const description = truncate(o.description.replace(/\s+/g, " ").trim(), 160);
  const images = [o.image || "/og-default.png"];
  return {
    title: truncate(o.title, 60),
    description,
    alternates: { canonical: o.path },
    openGraph: {
      type: o.type ?? "website",
      locale: SITE.locale,
      siteName: SITE.name,
      url: o.path,
      title: truncate(o.title, 60),
      description,
      images,
      ...(o.publishedTime ? { publishedTime: o.publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: truncate(o.title, 60), description, images },
  };
}

export const absUrl = (p: string) => (p.startsWith("http") ? p : `${SITE.url}${p}`);

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absUrl(it.path) })),
  };
}

/**
 * Gambar OG 1200x630 (JPG). Cloudinary: diubah lewat parameter URL. Gambar bawaan situs (/content/x.webp):
 * memakai pasangannya /content/x-og.jpg (webp kurang andal di pratinjau sosial). Lainnya apa adanya.
 */
export function ogImage(url?: string): string | undefined {
  if (!url) return undefined;
  if (/^\/content\/.+\.webp$/.test(url)) return url.replace(/\.webp$/, "-og.jpg");
  const m = url.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
  return m ? `${m[1]}f_jpg,q_auto,w_1200,h_630,c_fill/${m[2]}` : url;
}
