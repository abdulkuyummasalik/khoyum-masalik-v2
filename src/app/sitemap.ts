import type { MetadataRoute } from "next";
import { getCollection } from "@/lib/firestore-server";
import { isHttpUrl } from "@/lib/format";
import { SITE } from "@/lib/site";

type Item = { slug?: string; updateTime?: string; image?: string };

export const revalidate = 3600;

const when = (i: Item, fallback: Date) => {
  const d = i.updateTime ? new Date(i.updateTime) : fallback;
  return Number.isNaN(d.getTime()) ? fallback : d;
};
const newest = (items: Item[], fallback: Date) => items.reduce((a, i) => (when(i, fallback) > a ? when(i, fallback) : a), new Date(0));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, blog, gallery] = await Promise.all([
    getCollection<Item>("projects"),
    getCollection<Item>("blog"),
    getCollection<Item>("gallery"),
  ]);
  const now = new Date();
  const entries = (base: string, items: Item[], priority: number): MetadataRoute.Sitemap =>
    items
      .filter((i) => i.slug)
      .map((i) => ({
        url: `${SITE.url}/${base}/${i.slug}`,
        lastModified: when(i, now),
        changeFrequency: "monthly" as const,
        priority,
        ...(isHttpUrl(i.image) ? { images: [i.image] } : {}),
      }));
  const last = (items: Item[]) => (items.length ? newest(items, now) : now);
  return [
    { url: SITE.url, lastModified: last([...projects, ...blog, ...gallery]), changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/projects`, lastModified: last(projects), changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE.url}/gallery`, lastModified: last(gallery), changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE.url}/blog`, lastModified: last(blog), changeFrequency: "weekly", priority: 0.8 },
    ...entries("projects", projects, 0.8),
    ...entries("blog", blog, 0.7),
    ...entries("gallery", gallery, 0.6),
  ];
}
