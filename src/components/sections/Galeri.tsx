import { GalleryTiles, type Tile } from "@/components/GalleryTiles";
import { Button } from "@/components/ui/Button";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Topbar } from "@/components/ui/Topbar";
import { getGallery } from "@/lib/content";

export async function Galeri() {
  const items = (await getGallery()).slice(0, 5);
  if (!items.length) return null; // tanpa data, section disembunyikan

  const tiles: Tile[] = items.map((g) => ({
    slug: g.slug as string,
    title: g.alt || (g.slug as string),
    label: g.tags?.[0] ?? "Visual",
    src: g.src as string,
  }));

  return (
    <section id="galeri" className="bg-ink py-24 md:py-36">
      <div className="container-km">
        <Topbar index={7} label="Galeri" meta={`${tiles.length} visual`} />
        <SplitHeading
          parts={[{ text: "Galeri" }, { text: "visual", kind: "serif" }]}
          className="mt-12 text-[clamp(3.5rem,10.8vw,156px)] md:mt-16"
        />
        <div className="mt-12 md:mt-20">
          <GalleryTiles tiles={tiles} />
        </div>
        <div className="mt-12">
          <Button href="/gallery" variant="paper" large>Lihat semua galeri</Button>
        </div>
      </div>
    </section>
  );
}
