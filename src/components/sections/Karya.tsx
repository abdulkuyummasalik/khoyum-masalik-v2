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
    <section id="karya" className="bg-ink py-24 md:py-36">
      <div className="container-km">
        <Topbar index={index} label="Karya" meta={rows.length ? `${rows.length} proyek terpilih` : undefined} />
        <SplitHeading
          parts={[{ text: "Proyek" }, { text: "pilihan", kind: "serif" }]}
          className="mt-12 text-[clamp(3.5rem,10.8vw,156px)] md:mt-16"
        />
        <div className="mt-12 md:mt-20">
          {rows.length ? (
            <ProjectRows rows={rows} />
          ) : (
            <p className="border-y border-line py-10 text-mute">Proyek pilihan segera hadir.</p>
          )}
        </div>
        {listPage && all.length > 0 && (
          <div className="mt-12">
            <Button href="/projects" variant="paper" large>Lihat semua proyek</Button>
          </div>
        )}
      </div>
    </section>
  );
}
