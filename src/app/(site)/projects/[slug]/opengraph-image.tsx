import { getProjects } from "@/lib/content";
import { rowTitle } from "@/lib/format";
import { ogResponse, OG_SIZE, OG_TYPE } from "@/lib/og";
import { NAMES } from "@/lib/site";

export const alt = `Studi kasus proyek — ${NAMES.primary}`;
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 300;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  return ogResponse({
    kicker: `Proyek${p?.category ? ` · ${p.category}` : ""}`,
    title: p?.title ? rowTitle(p.title) : "Proyek",
    subtitle: p?.tags?.slice(0, 4).join(" · "),
  });
}
