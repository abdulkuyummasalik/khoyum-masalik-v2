import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/ArticleBody";
import { Share, Toc } from "@/components/ArticleAside";
import { MiniFooter } from "@/components/MiniFooter";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { JsonLd } from "@/components/ui/JsonLd";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { SafeImage } from "@/components/ui/SafeImage";
import { getPosts, parseIdDate } from "@/lib/content";
import { parseArticle } from "@/lib/article";
import { readTimeId } from "@/lib/format";
import { blogPostingLd, breadcrumbLd } from "@/lib/jsonld";
import { absUrl, ogImage, pageMetadata } from "@/lib/seo";
import { NAMES } from "@/lib/site";

export const revalidate = 300;
export const dynamicParams = true;

type Params = { slug: string };

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug as string }));
}

const find = async (slug: string) => (await getPosts()).find((p) => p.slug === slug) ?? null;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const p = await find((await params).slug);
  if (!p) return { title: "Artikel tidak ditemukan", robots: { index: false } };
  const iso = parseIdDate(p.date) ? new Date(parseIdDate(p.date)).toISOString() : undefined;
  return pageMetadata({
    title: p.title as string,
    description: p.excerpt || `Artikel teknis oleh ${NAMES.primary} tentang pengembangan software, IBM Maximo, dan backend.`,
    path: `/blog/${p.slug}`,
    type: "article",
    publishedTime: iso,
  });
}

export default async function BlogDetail({ params }: { params: Promise<Params> }) {
  const p = await find((await params).slug);
  if (!p) notFound();
  const url = absUrl(`/blog/${p.slug}`);
  const toc = parseArticle(p.content).flatMap((b) => (b.t === "h2" ? [{ id: b.id, text: b.text }] : []));
  const ts = parseIdDate(p.date);
  const author = p.author || NAMES.primary;
  const related = (await getPosts()).filter((x) => x.slug !== p.slug).slice(0, 3);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Beranda", path: "/" },
            { name: "Tulisan", path: "/blog" },
            { name: p.title as string, path: `/blog/${p.slug}` },
          ]),
          blogPostingLd({
            slug: p.slug as string,
            title: p.title as string,
            excerpt: p.excerpt,
            image: ogImage(p.image),
            tags: p.tags,
            published: ts ? new Date(ts).toISOString() : undefined,
            modified: (p as { updateTime?: string }).updateTime,
          }),
        ]}
      />
      <article className="bg-paper pt-32 text-ink md:pt-44">
        <header className="container-km">
          <Breadcrumb items={[{ label: "Beranda", href: "/" }, { label: "Tulisan", href: "/blog" }, { label: p.title as string }]} className="text-paper-mute" />
          <div className="label-mono mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
            {p.tags?.[0] && <span className="rounded-full bg-signal px-3.5 py-2 text-ink">{p.tags[0]}</span>}
            <span className="text-paper-mute">{[p.date, readTimeId(p.readTime)].filter(Boolean).join(" · ")}</span>
          </div>
          <h1 className="font-display mt-6 max-w-[16ch] text-[clamp(2.75rem,8vw,116px)] leading-[0.95] md:max-w-none">{p.title}</h1>
          <p className="mt-8 text-paper-mute">Oleh <span className="font-semibold text-ink">{author}</span></p>
          {p.image && (
            <ParallaxImage vt="cover" className="mt-10 aspect-[1328/640] rounded-3xl bg-paper-2">
              <SafeImage src={p.image} alt={`Sampul artikel ${p.title}`} fill priority sizes="(min-width: 1440px) 1328px, 100vw" className="object-cover" />
            </ParallaxImage>
          )}
        </header>

        <div className="container-km mt-14 grid gap-12 pb-24 md:mt-20 md:pb-36 lg:grid-cols-[200px_minmax(0,760px)_160px] lg:justify-between">
          <aside aria-label="Navigasi artikel"><Toc items={toc} /></aside>
          <div><ArticleBody content={p.content} /><Share url={url} title={p.title as string} className="mt-14 lg:hidden" /></div>
          <aside aria-label="Bagikan" className="hidden lg:block"><div className="sticky top-28"><Share url={url} title={p.title as string} /></div></aside>
        </div>
        {related.length > 0 && (
          <nav aria-label="Baca juga" className="container-km border-t border-line pb-24 pt-12 md:pb-32">
            <h2 className="label-mono text-paper-mute">Baca juga</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug as string}>
                  <Link href={`/blog/${r.slug}`} className="block rounded-2xl border border-line p-5 transition-colors hover:border-ink">
                    <span className="font-semibold">{r.title}</span>
                    {r.excerpt && <span className="mt-2 line-clamp-2 block text-sm text-paper-mute">{r.excerpt}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </article>
      <MiniFooter />
    </>
  );
}
