import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MiniFooter } from "@/components/MiniFooter";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Tag } from "@/components/ui/Chip";
import { JsonLd } from "@/components/ui/JsonLd";
import { SafeImage } from "@/components/ui/SafeImage";
import { SplitHeading, type HeadingPart } from "@/components/ui/SplitHeading";
import { getGallery } from "@/lib/content";
import { absUrl, breadcrumbLd, ogImage, pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const revalidate = 300;
export const dynamicParams = true;

type Params = { slug: string };

export async function generateStaticParams() {
  return (await getGallery()).map((g) => ({ slug: g.slug as string }));
}

async function find(slug: string) {
  const all = await getGallery();
  const i = all.findIndex((g) => g.slug === slug);
  if (i < 0) return null;
  const n = all.length;
  return { item: all[i], prev: n > 1 ? all[(i - 1 + n) % n] : null, next: n > 1 ? all[(i + 1) % n] : null };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const f = await find((await params).slug);
  if (!f) return { title: "Visual tidak ditemukan", robots: { index: false } };
  const g = f.item;
  return pageMetadata({
    title: g.alt || (g.slug as string),
    description: g.desc || g.tujuan || `Visual ${g.alt} dari galeri ${SITE.name}.`,
    path: `/gallery/${g.slug}`,
    image: ogImage(g.src),
  });
}

const HEX = /#(?:[0-9a-f]{3}){1,2}\b/gi;

export default async function GalleryDetail({ params }: { params: Promise<Params> }) {
  const f = await find((await params).slug);
  if (!f) notFound();
  const { item: g, prev, next } = f;
  const title = g.alt || (g.slug as string);
  const words = title.split(/\s+/);
  const last = words.pop() as string;
  const parts: HeadingPart[] = [...(words.length ? [{ text: words.join(" ") }] : []), { text: last, kind: "serif" }];
  const swatches = [...new Set((g.palet?.match(HEX) ?? []).map((h) => h.toLowerCase()))];
  const cols = [
    { k: "Tujuan", v: g.tujuan },
    { k: "Palet", v: g.palet },
    { k: "Potensi", v: g.potensi },
  ].filter((c) => c.v);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Galeri", path: "/gallery" }, { name: title, path: `/gallery/${g.slug}` }]),
          {
            "@context": "https://schema.org",
            "@type": "ImageObject",
            name: title,
            description: g.desc,
            contentUrl: g.src ? absUrl(g.src) : undefined,
            inLanguage: "id-ID",
            url: absUrl(`/gallery/${g.slug}`),
            keywords: g.tags?.join(", "),
            creator: { "@type": "Person", name: SITE.name, url: SITE.url },
          },
        ]}
      />
      <article className="bg-ink pt-32 text-paper md:pt-44">
        <div className="container-km">
          <Breadcrumb items={[{ label: "Beranda", href: "/" }, { label: "Galeri", href: "/gallery" }, { label: title }]} className="text-mute" />
          <SplitHeading as="h1" parts={parts} className="mt-6 text-[clamp(3rem,9vw,140px)] leading-[0.95]" />
          {g.tags && g.tags.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2">{g.tags.map((t) => (<li key={t}><Tag>{t}</Tag></li>))}</ul>
          )}
          {g.desc && <p className="mt-8 max-w-3xl text-lg leading-relaxed text-mute">{g.desc}</p>}
          {g.src && (
            <div className="relative mt-12 aspect-[1328/700] overflow-hidden rounded-3xl bg-ink-2">
              <SafeImage src={g.src} alt={`Visual ${title}`} fill priority sizes="(min-width: 1440px) 1328px, 100vw" className="object-cover" />
            </div>
          )}
          {cols.length > 0 && (
            <div className="mt-14 grid gap-10 border-t border-line pt-10 md:grid-cols-3 md:gap-12">
              {cols.map((c) => (
                <section key={c.k}>
                  <h2 className="label-mono text-signal">{c.k}</h2>
                  {c.k === "Palet" && swatches.length > 0 && (
                    <ul className="mt-5 flex flex-wrap gap-4">
                      {swatches.map((h) => (
                        <li key={h} className="flex items-center gap-2">
                          <span aria-hidden className="h-10 w-10 rounded-full border border-paper/20" style={{ background: h }} />
                          <span className="label-mono">{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-5 text-[17px] leading-relaxed text-mute">{c.v}</p>
                </section>
              ))}
            </div>
          )}
        </div>

        {(prev || next) && prev?.slug !== g.slug && (
          <nav aria-label="Navigasi galeri" className="mt-24 grid md:mt-32 md:grid-cols-2">
            {prev && (
              <Link href={`/gallery/${prev.slug}`} className="group border-t border-line px-[clamp(1.25rem,4vw,3.5rem)] py-12 transition-colors hover:bg-signal hover:text-ink md:py-20">
                <p className="label-mono opacity-70">← Sebelumnya</p>
                <p className="font-display mt-3 text-[clamp(2rem,5vw,72px)] leading-none">{prev.alt || prev.slug}</p>
              </Link>
            )}
            {next && (
              <Link href={`/gallery/${next.slug}`} className="group border-t border-line px-[clamp(1.25rem,4vw,3.5rem)] py-12 transition-colors hover:bg-signal hover:text-ink md:border-l md:py-20 md:text-right">
                <p className="label-mono opacity-70">Berikutnya →</p>
                <p className="font-display mt-3 text-[clamp(2rem,5vw,72px)] leading-none">{next.alt || next.slug}</p>
              </Link>
            )}
          </nav>
        )}
      </article>
      <MiniFooter />
    </>
  );
}
