"use client";
import Link from "next/link";
import { useState } from "react";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { SafeImage } from "@/components/ui/SafeImage";
import { Chip } from "@/components/ui/Chip";
import { useQueryParams } from "@/hooks/useQueryParams";

export type PostCardData = { slug: string; title: string; excerpt?: string; image?: string; tag?: string; tags: string[]; date?: string; readTime?: string };
const PAGE = 8;

/** Chip kategori (?kategori=), artikel utama, daftar baris (hover = latar signal), "Muat lebih banyak". */
export function BlogBrowser({ posts }: { posts: PostCardData[] }) {
  const q = useQueryParams();
  const [shown, setShown] = useState(PAGE);
  const tags = [...new Set(posts.flatMap((p) => p.tags))];
  const kat = q.get("kategori");
  const active = kat && tags.includes(kat) ? kat : "";
  const list = active ? posts.filter((p) => p.tags.includes(active)) : posts;
  const [first, ...rest] = list;
  const rows = rest.slice(0, shown);

  return (
    <div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
          <Chip active={!active} onClick={() => { q.set({ kategori: null }); setShown(PAGE); }} className="min-h-11">Semua</Chip>
          {tags.map((t) => (
            <Chip key={t} active={active === t} onClick={() => { q.set({ kategori: t }); setShown(PAGE); }} className="min-h-11">{t}</Chip>
          ))}
        </div>
      )}

      {first && (
        <Link href={`/blog/${first.slug}`} data-pt-title={first.title} data-cursor="BUKA" className="group mt-10 grid items-center gap-8 rounded-3xl md:mt-14 md:grid-cols-2 md:gap-10 xl:grid-cols-[minmax(0,640px)_minmax(0,1fr)] xl:gap-14">
          <ParallaxImage
            vt="card"
            className="aspect-[640/440] rounded-3xl bg-ink-2"
            overlay={first.tag ? <span className="label-mono absolute left-5 top-5 rounded-full bg-signal px-3.5 py-2 text-ink">{first.tag}</span> : undefined}
          >
            {first.image && (
              <SafeImage src={first.image} alt={`Sampul artikel ${first.title}`} fill priority sizes="(min-width: 768px) 640px, 100vw" className="object-cover transition-transform duration-[350ms] group-hover:scale-105" />
            )}
          </ParallaxImage>
          <div>
            <p className="label-mono text-mute">{[first.date, first.readTime].filter(Boolean).join(" · ")}</p>
            <h2 className="font-display mt-4 break-words text-[clamp(2.25rem,5vw,68px)] leading-[0.98] transition-colors group-hover:text-signal">{first.title}</h2>
            {first.excerpt && <p className="mt-5 max-w-xl text-lg leading-relaxed text-mute">{first.excerpt}</p>}
            <span className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-signal px-7 font-semibold text-ink">Baca artikel <span aria-hidden>→</span></span>
          </div>
        </Link>
      )}

      {rows.length > 0 && (
        <ul className="mt-16 border-t border-line md:mt-24">
          {rows.map((p) => (
            <li key={p.slug} className="border-b border-line">
              <Link
                href={`/blog/${p.slug}`}
                data-pt-title={p.title}
                data-cursor="BUKA"
                className="group flex flex-wrap items-center gap-x-8 gap-y-2 py-6 text-paper transition-colors duration-300 hover:bg-signal hover:text-ink focus-visible:bg-signal focus-visible:text-ink md:-mx-6 md:min-h-[100px] md:flex-nowrap md:px-6"
              >
                <span className="label-mono w-full shrink-0 opacity-70 md:w-28">{p.date}</span>
                <span className="font-display min-w-0 flex-1 text-[clamp(1.5rem,3vw,40px)] leading-[1.05] transition-transform duration-300 md:group-hover:translate-x-4">{p.title}</span>
                {p.tag && <span className="label-mono shrink-0 rounded-full border border-current/40 px-3 py-1.5">{p.tag}</span>}
                <span className="label-mono hidden shrink-0 opacity-70 lg:block">{p.readTime}</span>
                <span aria-hidden className="shrink-0 text-2xl">→</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {list.length === 0 && <p className="mt-10 border-y border-line py-10 text-mute">Belum ada tulisan di kategori ini.</p>}
      {rest.length > shown && (
        <div className="mt-14 flex justify-center">
          <button type="button" onClick={() => setShown((n) => n + PAGE)} className="inline-flex h-[52px] items-center gap-2 rounded-full border border-paper/30 px-8 font-semibold transition hover:border-paper">
            Muat lebih banyak <span aria-hidden>↓</span>
          </button>
        </div>
      )}
    </div>
  );
}
