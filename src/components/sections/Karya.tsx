import { ParallaxLayer } from "@/components/motion/ParallaxLayer";
import { ProjectRows, type ProjectRow } from "@/components/ProjectRows";
import { Button } from "@/components/ui/Button";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Topbar } from "@/components/ui/Topbar";
import { pickFeatured } from "@/lib/collections";
import { getProjects } from "@/lib/content";
import { getSections } from "@/lib/content";
import { listPageEnabled } from "@/lib/sections";
import { rowTitle, yearOf } from "@/lib/format";


export async function Karya({ index = 3 }: { index?: number } = {}) {
  const [all, sections] = await Promise.all([getProjects(), getSections()]);
  const projects = pickFeatured(all, 6);
  const listPage = listPageEnabled(sections, "projects");
  const rows: ProjectRow[] = projects.map((p) => ({
    slug: p.slug as string,
    title: rowTitle(p.title as string),
    image: p.image,
    meta: [p.category || p.tags?.[0], p.year ? yearOf(p.year) : yearOf(p.createdAt)].filter(Boolean).join(" · "),
  }));

  return (
    <section id="karya" data-m="layers" className="relative overflow-clip bg-ink py-24 md:py-36">
      <ParallaxLayer decor depth={-0.5} rotate={25} lite className="absolute -right-24 top-32 h-[320px] w-[320px] rounded-full border border-signal/30" />
      <div className="container-km relative">
        <Topbar index={index} label="Karya" meta={rows.length ? `${rows.length} proyek terpilih` : undefined} />
        <ParallaxLayer depth={0.32} lite>
          <SplitHeading
            parts={[{ text: "Proyek" }, { text: "pilihan", kind: "serif" }]}
            className="mt-12 text-[clamp(3.5rem,10.8vw,156px)] md:mt-16"
          />
        </ParallaxLayer>
        <div className="mt-12 md:mt-20">
          {rows.length ? (
            <ProjectRows rows={rows} />
          ) : (
            <p className="border-y border-line py-10 text-mute">Proyek pilihan segera hadir.</p>
          )}
        </div>
        {listPage && all.length > 0 && (
          <div className="mt-12">
            <Button href="/projects" variant="paper" large data-magnetic>Lihat semua proyek</Button>
          </div>
        )}
      </div>
    </section>
  );
}
