// Pembentuk entri sitemap (murni, bisa diuji): satu URL satu entri, hanya konten published dan halaman yang aktif.
import { isPublished } from "@/lib/collections";
import { parseIdDate } from "@/lib/id-date";
import { listPageEnabled, type SectionsDoc } from "@/lib/sections";
import { SITE_URL } from "@/lib/site";

export type SitemapDoc = {
  slug?: string;
  title?: string;
  alt?: string;
  image?: string;
  src?: string;
  date?: string;
  updatedAt?: number | string;
  updateTime?: string;
  published?: boolean;
};
export type SitemapEntry = { url: string; lastModified?: Date; images?: string[] };

const toDate = (v: unknown): Date | undefined => {
  const d = typeof v === "number" || (typeof v === "string" && v) ? new Date(v) : undefined;
  return d && !Number.isNaN(d.getTime()) ? d : undefined;
};

/** lastmod: updatedAt (admin) → updateTime (Firestore) → tanggal artikel. Tidak diketahui → dikosongkan (bukan "sekarang"). */
export const lastModOf = (d: SitemapDoc): Date | undefined =>
  toDate(d.updatedAt) ?? toDate(d.updateTime) ?? (parseIdDate(d.date) ? new Date(parseIdDate(d.date)) : undefined);

/** Gambar untuk sitemap: URL http(s) apa adanya; jalur lokal ("/content/x.webp") dijadikan absolut. */
export const imageUrl = (u?: string): string | undefined => {
  if (typeof u !== "string") return undefined;
  if (u.startsWith("/") && !u.startsWith("//")) return `${SITE_URL}${u}`;
  return /^https?:\/\//.test(u) ? u : undefined;
};

const newest = (ds: (Date | undefined)[]) => ds.reduce<Date | undefined>((a, d) => (d && (!a || d > a) ? d : a), undefined);

export function buildSitemap(input: {
  projects: SitemapDoc[];
  blog: SitemapDoc[];
  gallery: SitemapDoc[];
  sections: SectionsDoc | null | undefined;
}): SitemapEntry[] {
  const usable = (list: SitemapDoc[]) => list.filter((d) => isPublished(d) && d.slug && (d.title || d.alt));
  const projects = usable(input.projects);
  const blog = usable(input.blog);
  const gallery = usable(input.gallery);
  const mods = (l: SitemapDoc[]) => newest(l.map(lastModOf));

  const map = new Map<string, SitemapEntry>();
  const put = (e: SitemapEntry) => {
    const prev = map.get(e.url);
    // Satu URL satu entri: bila dobel, pertahankan yang lastmod-nya paling baru.
    if (!prev || (e.lastModified && (!prev.lastModified || e.lastModified > prev.lastModified))) map.set(e.url, e);
  };
  const detail = (base: string, list: SitemapDoc[]) => {
    for (const d of list) {
      const img = imageUrl(d.image ?? d.src);
      put({ url: `${SITE_URL}/${base}/${d.slug}`, lastModified: lastModOf(d), ...(img ? { images: [img] } : {}) });
    }
  };

  put({ url: SITE_URL, lastModified: newest([mods(projects), mods(blog), mods(gallery)]) });
  if (listPageEnabled(input.sections, "projects")) put({ url: `${SITE_URL}/projects`, lastModified: mods(projects) });
  if (listPageEnabled(input.sections, "gallery")) put({ url: `${SITE_URL}/gallery`, lastModified: mods(gallery) });
  if (listPageEnabled(input.sections, "blog")) put({ url: `${SITE_URL}/blog`, lastModified: mods(blog) });
  detail("projects", projects);
  detail("blog", blog);
  detail("gallery", gallery);
  return [...map.values()];
}
