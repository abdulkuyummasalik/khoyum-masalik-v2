"use client";
import Link from "next/link";
import { useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { SafeImage } from "@/components/ui/SafeImage";
import { useQueryParams } from "@/hooks/useQueryParams";

export type GalleryCard = { slug: string; title: string; src: string; tags: string[] };
const PAGE = 12;
// Rasio bergantian agar masonry 3 kolom bertinggi bervariasi.
const RATIOS = ["aspect-[4/5]", "aspect-square", "aspect-[3/4]", "aspect-[5/4]", "aspect-[4/5]", "aspect-[1/1]"];

/** Filter tag (?kategori=) + masonry 3 kolom (CSS columns) + "Muat lebih banyak". */
export function GalleryBrowser({ items }: { items: GalleryCard[] }) {
  const q = useQueryParams();
  const [shown, setShown] = useState(PAGE);
  const tags = [...new Set(items.flatMap((i) => i.tags))];
  const kat = q.get("kategori");
  const active = kat && tags.includes(kat) ? kat : "";
  const list = active ? items.filter((i) => i.tags.includes(active)) : items;
  const visible = list.slice(0, shown);
  const pick = (t: string) => { q.set({ kategori: t || null }); setShown(PAGE); };

  return (
    <div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
          <Chip active={!active} onClick={() => pick("")} className="min-h-11">Semua</Chip>
          {tags.map((t) => (<Chip key={t} active={active === t} onClick={() => pick(t)} className="min-h-11">{t}</Chip>))}
        </div>
      )}
      <ul className="mt-10 columns-1 gap-6 sm:columns-2 lg:columns-3">
        {visible.map((g, i) => (
          <li key={g.slug} className="mb-6 break-inside-avoid">
            <Link href={`/gallery/${g.slug}`} data-pt-title={g.title} data-m="pimg" data-vt data-cursor="LIHAT" className="group relative block overflow-hidden rounded-3xl bg-ink-2 outline-offset-4 transition-shadow duration-300 hover:shadow-[0_0_0_3px_var(--signal)] focus-visible:shadow-[0_0_0_3px_var(--signal)]">
              <div className={`relative ${RATIOS[i % RATIOS.length]}`}>
                <div className="m-pimg-inner">{g.src ? (<SafeImage
                  src={g.src}
                  alt={`Visual ${g.title}`}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                  priority={i === 0}
                  loading={i < 3 ? "eager" : "lazy"}
                  className="object-cover transition-transform duration-[350ms] group-hover:scale-105"
                />) : (
                  <span aria-hidden className="absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent_0_12px,rgb(255_255_255/0.045)_12px_24px)]" />
                )}</div>
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/5 to-transparent" aria-hidden />
              <span aria-hidden className="label-mono pointer-events-none absolute left-1/2 top-1/2 hidden h-24 w-24 -translate-x-1/2 -translate-y-1/2 scale-75 place-items-center rounded-full bg-signal text-ink opacity-0 transition duration-300 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 [@media(hover:hover)]:grid">Lihat</span>
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="label-mono text-paper/70">{g.tags[0] ?? "Visual"}</p>
                <h2 className="font-display mt-1 text-[clamp(1.6rem,2.4vw,34px)] leading-[1.05]">{g.title}</h2>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="border-y border-line py-10 text-mute">Belum ada visual di kategori ini.</p>}
      {list.length > shown && (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={() => setShown((n) => n + PAGE)} className="inline-flex h-[52px] items-center gap-2 rounded-full border border-paper/30 px-8 font-semibold transition hover:border-paper">
            Muat lebih banyak <span aria-hidden>↓</span>
          </button>
        </div>
      )}
    </div>
  );
}
