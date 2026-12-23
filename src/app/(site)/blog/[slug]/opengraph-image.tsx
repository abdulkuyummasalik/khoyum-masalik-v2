import { getPosts } from "@/lib/content";
import { ogResponse, OG_SIZE, OG_TYPE } from "@/lib/og";
import { NAMES } from "@/lib/site";

export const alt = `Artikel — ${NAMES.primary}`;
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 300;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = (await getPosts()).find((x) => x.slug === slug);
  return ogResponse({ kicker: `Tulisan${p?.tags?.[0] ? ` · ${p.tags[0]}` : ""}`, title: p?.title ?? "Tulisan", subtitle: p?.date });
}
