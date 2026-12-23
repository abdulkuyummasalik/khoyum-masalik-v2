import type { MetadataRoute } from "next";
import { isPublished } from "@/lib/collections";
import { getCollection, getDocument } from "@/lib/firestore-server";
import { listPageEnabled, type SectionsDoc } from "@/lib/sections";
import { SITE } from "@/lib/site";

type Item = { slug?: string; updateTime?: string; image?: string };

export const revalidate = 3600;

/** Gambar untuk sitemap: URL http(s) apa adanya; jalur lokal ("/content/x.webp") dijadikan absolut. */
const imageUrl = (u?: string): string | undefined => {
  if (typeof u !== "string") return undefined;
  if (u.startsWith("/") && !u.startsWith("//")) return `${SITE.url}${u}`;
  return /^https?:\/\//.test(u) ? u : undefined;
};

const when = (i: Item, fallback: Date) => {
  const d = i.updateTime ? new Date(i.updateTime) : fallback;
  return Number.isNaN(d.getTime()) ? fallback : d;
};
const newest = (items: Item[], fallback: Date) => items.reduce((a, i) => (when(i, fallback) > a ? when(i, fallback) : a), new Date(0));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [rawProjects, rawBlog, rawGallery, sections] = await Promise.all([
    getCollection<Item & { published?: boolean }>("projects"),
    getCollection<Item & { published?: boolean }>("blog"),
    getCollection<Item & { published?: boolean }>("gallery"),
    getDocument<SectionsDoc>("settings/sections"),
  ]);
  const projects = rawProjects.filter(isPublished);
  const blog = rawBlog.filter(isPublished);
  const gallery = rawGallery.filter(isPublished);
  const now = new Date();
  const entries = (base: string, items: Item[], priority: number): MetadataRoute.Sitemap =>
    items
      .filter((i) => i.slug)
      .map((i) => ({
        url: `${SITE.url}/${base}/${i.slug}`,
        lastModified: when(i, now),
        changeFrequency: "monthly" as const,
        priority,
        ...(imageUrl(i.image) ? { images: [imageUrl(i.image) as string] } : {}),
      }));
  const last = (items: Item[]) => (items.length ? newest(items, now) : now);
  return [
    { url: SITE.url, lastModified: last([...projects, ...blog, ...gallery]), changeFrequency: "weekly", priority: 1 },
    ...(listPageEnabled(sections, "projects") ? [{ url: `${SITE.url}/projects`, lastModified: last(projects), changeFrequency: "weekly" as const, priority: 0.9 }] : []),
    ...(listPageEnabled(sections, "gallery") ? [{ url: `${SITE.url}/gallery`, lastModified: last(gallery), changeFrequency: "weekly" as const, priority: 0.8 }] : []),
    ...(listPageEnabled(sections, "blog") ? [{ url: `${SITE.url}/blog`, lastModified: last(blog), changeFrequency: "weekly" as const, priority: 0.8 }] : []),
    ...entries("projects", projects, 0.8),
    ...entries("blog", blog, 0.7),
    ...entries("gallery", gallery, 0.6),
  ];
}
