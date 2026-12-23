import { getGallery } from "@/lib/content";
import { ogResponse, OG_SIZE, OG_TYPE } from "@/lib/og";
import { NAMES } from "@/lib/site";

export const alt = `Visual galeri — ${NAMES.primary}`;
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 300;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = (await getGallery()).find((x) => x.slug === slug);
  return ogResponse({ kicker: `Galeri${g?.tags?.[0] ? ` · ${g.tags[0]}` : ""}`, title: g?.alt ?? "Galeri", subtitle: g?.tags?.slice(1, 3).join(" · ") });
}
