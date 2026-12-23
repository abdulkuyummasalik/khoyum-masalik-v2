import type { MetadataRoute } from "next";
import { getCollection, getDocument } from "@/lib/firestore-server";
import type { SectionsDoc } from "@/lib/sections";
import { buildSitemap, type SitemapDoc } from "@/lib/sitemap";

// Data dibaca lewat fetch ber-tag "firestore" (sama dengan halaman lain), jadi ikut ter-revalidate saat konten berubah.
export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, blog, gallery, sections] = await Promise.all([
    getCollection<SitemapDoc>("projects"),
    getCollection<SitemapDoc>("blog"),
    getCollection<SitemapDoc>("gallery"),
    getDocument<SectionsDoc>("settings/sections"),
  ]);
  return buildSitemap({ projects, blog, gallery, sections }).map((e) => ({
    url: e.url,
    ...(e.lastModified ? { lastModified: e.lastModified } : {}),
    ...(e.images ? { images: e.images } : {}),
  }));
}
