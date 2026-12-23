import type { Metadata } from "next";
import { NAMES, SITE, SITE_URL } from "@/lib/site";
import { truncate } from "@/lib/format";

/** Sufiks judul halaman (cocok dengan `title.template` di app/layout.tsx). */
export const TITLE_SUFFIX = ` | ${NAMES.primary}`;

/**
 * Judul halaman: bila "judul | Abdul Kuyum Masalik" muat dalam 60 karakter, biarkan template menambahkan sufiks;
 * bila tidak, pakai judul saja (absolute, dipotong 60) agar tidak terpotong di hasil pencarian.
 */
export function pageTitle(t: string): NonNullable<Metadata["title"]> {
  const s = t.replace(/\s+/g, " ").trim();
  return s.length + TITLE_SUFFIX.length <= 60 ? s : { absolute: truncate(s, 60) };
}

/** Deskripsi 120-160 karakter: yang terlalu pendek dilengkapi identitas penulis, yang terlalu panjang dipotong. */
export function fitDescription(raw: string): string {
  let d = raw.replace(/\s+/g, " ").trim();
  if (d.length < 120) d = `${d}${/[.!?]$/.test(d) ? "" : "."} Oleh ${NAMES.primary} (${NAMES.display}), ${SITE.jobTitleFull} di Bogor.`;
  if (d.length < 120) d = `${d} ${SITE.description}`;
  return truncate(d, 160);
}

const plain = (t: NonNullable<Metadata["title"]>): string => (typeof t === "string" ? t : "absolute" in t && typeof t.absolute === "string" ? t.absolute : NAMES.primary);

/**
 * Metadata per halaman: title, description, canonical, OG, Twitter. Gambar OG SENGAJA tidak disetel di sini:
 * tiap segmen punya berkas opengraph-image/twitter-image yang dibangkitkan (judul + nama). `image` hanya untuk
 * kasus khusus (menimpa gambar bawaan segmen).
 */
export function pageMetadata(o: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
}): Metadata {
  const description = fitDescription(o.description);
  const title = pageTitle(o.title);
  const images = o.image ? [o.image] : undefined;
  return {
    title,
    description,
    alternates: { canonical: o.path },
    openGraph: {
      type: o.type ?? "website",
      locale: SITE.locale,
      siteName: NAMES.primary,
      url: o.path,
      title: plain(title),
      description,
      ...(images ? { images } : {}),
      ...(o.publishedTime ? { publishedTime: o.publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: plain(title), description, ...(images ? { images } : {}) },
  };
}

export const absUrl = (p: string) => (p.startsWith("http") ? p : `${SITE_URL}${p}`);

/** Gambar OG 1200x630 (JPG) untuk JSON-LD. Cloudinary: lewat parameter URL; /content/x.webp: pasangannya x-og.jpg. */
export function ogImage(url?: string): string | undefined {
  if (!url) return undefined;
  if (/^\/content\/.+\.webp$/.test(url)) return url.replace(/\.webp$/, "-og.jpg");
  const m = url.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
  return m ? `${m[1]}f_jpg,q_auto,w_1200,h_630,c_fill/${m[2]}` : url;
}

/** Default lama yang pernah di-seed ke settings/landing.seo. Bila CMS masih memuatnya, anggap kosong agar default terbaru dari kode dipakai. */
export const STALE_SEO = [
  "Khoyum Masalik — Software Engineer",
  "Khoyum Masalik — Software Engineer & Konsultan IBM Maximo",
  "Portofolio Khoyum Masalik, Software Engineer: aplikasi web, sistem kustom, dan konsultasi IBM Maximo.",
  "Khoyum Masalik, Software Engineer di Bogor: aplikasi web fullstack, backend Go dan Laravel, serta konsultasi migrasi IBM Maximo 7 ke 9.",
] as const;

/** Nilai SEO dari CMS bila diisi admin (bukan sisa seed lama); selain itu `fallback`. */
export const cmsSeo = (value: string | undefined, fallback: string): string => {
  const v = value?.replace(/\s+/g, " ").trim();
  return v && !(STALE_SEO as readonly string[]).includes(v) ? v : fallback;
};
