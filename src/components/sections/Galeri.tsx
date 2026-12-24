import { ParallaxLayer } from "@/components/motion/ParallaxLayer";
import { GalleryTiles, type Tile } from "@/components/GalleryTiles";
import { Button } from "@/components/ui/Button";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Topbar } from "@/components/ui/Topbar";
import { getGallery, getSections } from "@/lib/content";
import { listPageEnabled } from "@/lib/sections";

export async function Galeri({ index = 7 }: { index?: number } = {}) {
  const [all, sections] = await Promise.all([getGallery(), getSections()]);
  const items = all.slice(0, 5);
  const listPage = listPageEnabled(sections, "gallery");
  if (!items.length) return null; // tanpa data, section disembunyikan

  const tiles: Tile[] = items.map((g) => ({
    slug: g.slug as string,
    title: g.alt || (g.slug as string),
    label: g.tags?.[0] ?? "Visual",
    src: g.src ?? "",
  }));

  return (
    <section id="galeri" data-m="layers" className="relative overflow-clip bg-ink py-24 md:py-36">
      <ParallaxLayer decor depth={0.5} rotate={-30} lite className="absolute -left-24 top-40 h-[320px] w-[320px] rounded-full border border-signal/25" />
      <div className="container-km relative">
        <Topbar index={index} label="Galeri" meta={`${tiles.length} visual`} />
        <ParallaxLayer depth={0.28} lite>
          <SplitHeading
            parts={[{ text: "Galeri" }, { text: "visual", kind: "serif" }]}
            className="mt-12 text-[clamp(3.5rem,10.8vw,156px)] md:mt-16"
          />
        </ParallaxLayer>
        <div className="mt-12 md:mt-20">
          <GalleryTiles tiles={tiles} />
        </div>
        {listPage && (
          <div className="mt-12">
            <Button href="/gallery" variant="paper" large data-magnetic>Lihat semua galeri</Button>
          </div>
        )}
      </div>
    </section>
  );
}
