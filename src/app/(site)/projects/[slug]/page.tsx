import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MiniFooter } from "@/components/MiniFooter";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Chip";
import { JsonLd } from "@/components/ui/JsonLd";
import { SafeImage } from "@/components/ui/SafeImage";
import { SplitHeading, type HeadingPart } from "@/components/ui/SplitHeading";
import { getProjects } from "@/lib/content";
import { isHttpUrl, rowTitle, yearOf } from "@/lib/format";
import { absUrl, breadcrumbLd, ogImage, pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const revalidate = 300;
export const dynamicParams = true;

type Params = { slug: string };

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug as string }));
}

async function find(slug: string) {
  const all = await getProjects();
  const i = all.findIndex((p) => p.slug === slug);
  return i < 0 ? null : { project: all[i], next: all.length > 1 ? all[(i + 1) % all.length] : null };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const found = await find((await params).slug);
  if (!found) return { title: "Proyek tidak ditemukan", robots: { index: false } };
  const p = found.project;
  return pageMetadata({
    title: rowTitle(p.title as string),
    description: p.description || p.overview?.[0] || `Studi kasus proyek ${p.title} oleh ${SITE.name}.`,
    path: `/projects/${p.slug}`,
    image: ogImage(p.image),
  });
}

const Block = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <section className="grid gap-6 border-t border-line py-12 md:grid-cols-[240px_1fr] md:gap-12 md:py-16">
    <h2 className="label-mono text-signal">{label}</h2>
    <div>{children}</div>
  </section>
);

export default async function ProjectDetail({ params }: { params: Promise<Params> }) {
  const found = await find((await params).slug);
  if (!found) notFound();
  const { project: p, next } = found;

  const title = rowTitle(p.title as string);
  const words = title.split(/\s+/);
  const last = words.pop() as string;
  const parts: HeadingPart[] = [...(words.length ? [{ text: words.join(" ") }] : []), { text: last, kind: "serif" }];
  const year = yearOf(p.year ?? p.createdAt);
  const meta = [
    { k: "Peran", v: p.role },
    { k: "Jenis", v: p.category },
    { k: "Tahun", v: year },
    { k: "Stack", v: p.tags?.join(", ") },
  ].filter((m) => m.v);
  const overview = p.overview?.filter(Boolean) ?? [];
  const roles = p.roles?.filter(Boolean) ?? [];
  const gallery = p.gallery?.filter(isHttpUrl) ?? [];
  const results = p.results?.filter((r) => r.n && r.l) ?? [];
  const live = isHttpUrl(p.liveUrl) ? p.liveUrl : null;
  const repo = isHttpUrl(p.repoUrl) ? p.repoUrl : null;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Beranda", path: "/" },
            { name: "Proyek", path: "/projects" },
            { name: title, path: `/projects/${p.slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: title,
            url: absUrl(`/projects/${p.slug}`),
            description: p.description,
            image: p.image,
            genre: p.category,
            keywords: p.tags?.join(", "),
            author: { "@type": "Person", name: SITE.name, url: SITE.url },
          },
        ]}
      />
      <article className="bg-ink pt-32 text-paper md:pt-44">
        <div className="container-km">
          <Breadcrumb items={[{ label: "Beranda", href: "/" }, { label: "Proyek", href: "/projects" }, { label: title }]} className="text-mute" />
          <SplitHeading as="h1" parts={parts} className="mt-6 text-[clamp(3rem,9vw,140px)] leading-[0.95]" />
          {rowTitle(p.title as string) !== p.title && <p className="mt-6 max-w-3xl text-lg text-mute">{p.title}</p>}
          <div className="mt-8 flex flex-wrap gap-2">
            {p.category && <Tag className="min-h-8">{p.category}</Tag>}
          </div>

          {meta.length > 0 && (
            <dl className="mt-12 grid grid-cols-2 gap-8 border-t border-line pt-8 md:grid-cols-4">
              {meta.map((m) => (
                <div key={m.k}>
                  <dt className="label-mono text-mute">{m.k}</dt>
                  <dd className="mt-2 text-lg font-semibold">{m.v}</dd>
                </div>
              ))}
            </dl>
          )}

          {p.image && (
            <div className="relative mt-12 aspect-[1328/640] overflow-hidden rounded-3xl bg-ink-2">
              <SafeImage src={p.image} alt={`Tampilan utama proyek ${title}`} fill priority sizes="(min-width: 1440px) 1328px, 100vw" className="object-cover" />
            </div>
          )}

          <div className="mt-16 md:mt-24">
            {p.challenge && (
              <Block label="Tantangan"><p className="font-serif-i text-[clamp(1.5rem,2.6vw,38px)] leading-[1.2]">{p.challenge}</p></Block>
            )}
            {p.solution && (
              <Block label="Solusi"><p className="font-serif-i text-[clamp(1.5rem,2.6vw,38px)] leading-[1.2]">{p.solution}</p></Block>
            )}
            {overview.length > 0 && (
              <Block label="Ringkasan">
                <p className="font-serif-i text-[clamp(1.5rem,2.6vw,38px)] leading-[1.2]">{overview[0]}</p>
                {overview.slice(1).map((t, i) => (
                  <p key={i} className="mt-6 max-w-3xl text-lg leading-relaxed text-mute">{t}</p>
                ))}
              </Block>
            )}
            {results.length > 0 && (
              <Block label="Hasil">
                <ul className="grid gap-8 sm:grid-cols-3">
                  {results.slice(0, 3).map((r) => (
                    <li key={r.l}>
                      <p className="font-display text-[clamp(3rem,6vw,96px)] leading-none text-signal">{r.n}</p>
                      <p className="mt-3 text-mute">{r.l}</p>
                    </li>
                  ))}
                </ul>
              </Block>
            )}
            {roles.length > 0 && (
              <Block label="Tanggung jawab">
                <ul className="max-w-3xl space-y-4 text-lg leading-relaxed">
                  {roles.map((r, i) => (
                    <li key={i} className="flex gap-4">
                      <span aria-hidden className="label-mono mt-1.5 w-8 shrink-0 text-mute">{String(i + 1).padStart(2, "0")}</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </Block>
            )}
            {(p.techDesc || (p.tags && p.tags.length > 0)) && (
              <Block label="Teknologi">
                {p.techDesc && <p className="max-w-3xl text-lg leading-relaxed text-mute">{p.techDesc}</p>}
                {p.tags && p.tags.length > 0 && (
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {p.tags.map((t) => (<li key={t}><Tag>{t}</Tag></li>))}
                  </ul>
                )}
              </Block>
            )}
          </div>

          {gallery.length > 0 && (
            <div className={`mt-4 grid gap-6 ${gallery.length > 1 ? "md:grid-cols-2" : ""}`}>
              {gallery.slice(0, 4).map((src, i) => (
                <div key={src} className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-ink-2">
                  <SafeImage src={src} alt={`Cuplikan ${i + 1} proyek ${title}`} fill loading="lazy" sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
                </div>
              ))}
            </div>
          )}

          {(live || repo) && (
            <div className="mt-12 flex flex-wrap gap-3">
              {live && <Button href={live} variant="acc" large target="_blank" rel="noopener noreferrer">Lihat live</Button>}
              {repo && <Button href={repo} variant="ghost-d" large target="_blank" rel="noopener noreferrer">Repo</Button>}
            </div>
          )}
        </div>

        {next && next.slug !== p.slug && (
          <Link href={`/projects/${next.slug}`} className="group mt-24 block bg-signal text-ink md:mt-32">
            <div className="container-km py-14 md:py-24">
              <p className="label-mono">Selanjutnya</p>
              <p className="font-display mt-4 flex items-baseline justify-between gap-6 text-[clamp(2.5rem,8vw,120px)] leading-[0.95]">
                <span>{rowTitle(next.title as string)}</span>
                <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-3">→</span>
              </p>
            </div>
          </Link>
        )}
      </article>
      {!(next && next.slug !== p.slug) && <div className="h-24 bg-ink" />}
      <MiniFooter />
    </>
  );
}
