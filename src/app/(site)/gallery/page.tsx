import type { Metadata } from "next";
import { GalleryBrowser, type GalleryCard } from "@/components/GalleryBrowser";
import { MiniFooter } from "@/components/MiniFooter";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { JsonLd } from "@/components/ui/JsonLd";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { getGallery, getSections } from "@/lib/content";
import { listPageEnabled } from "@/lib/sections";
import { notFound } from "next/navigation";
import { absUrl, breadcrumbLd, pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "Galeri Visual",
  description: "Koleksi visual dan eksplorasi desain antarmuka dari Khoyum Masalik: komposisi, palet warna, dan potensi penerapannya.",
  path: "/gallery",
});

export default async function GalleryPage() {
  if (!listPageEnabled(await getSections(), "gallery")) notFound();
  const items = await getGallery();
  const cards: GalleryCard[] = items.map((g) => ({ slug: g.slug as string, title: g.alt || (g.slug as string), src: g.src as string, tags: g.tags ?? [] }));
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Galeri", path: "/gallery" }]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Galeri visual",
            url: absUrl("/gallery"),
            isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
            hasPart: items.slice(0, 12).map((g) => ({ "@type": "ImageObject", name: g.alt, contentUrl: g.src, url: absUrl(`/gallery/${g.slug}`) })),
          },
        ]}
      />
      <div className="bg-ink pb-24 pt-32 text-paper md:pb-36 md:pt-44">
        <div className="container-km">
          <Breadcrumb items={[{ label: "Beranda", href: "/" }, { label: "Galeri" }]} className="text-mute" />
          <SplitHeading as="h1" parts={[{ text: "Galeri" }, { text: "visual", kind: "serif" }]} className="mt-6 text-[clamp(3.5rem,11vw,156px)]" />
          <p className="label-mono mt-6 text-mute">{cards.length} visual</p>
          <div className="mt-12 md:mt-16">
            {cards.length ? <GalleryBrowser items={cards} /> : <p className="border-y border-line py-10 text-mute">Galeri segera hadir.</p>}
          </div>
        </div>
      </div>
      <MiniFooter />
    </>
  );
}
