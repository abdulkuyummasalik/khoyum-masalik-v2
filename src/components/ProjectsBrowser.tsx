"use client";
import Link from "next/link";
import { useState } from "react";
import { ProjectRows, type ProjectRow } from "@/components/ProjectRows";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { SafeImage } from "@/components/ui/SafeImage";
import { Chip } from "@/components/ui/Chip";
import { useQueryParams } from "@/hooks/useQueryParams";

export type ProjectCardData = { slug: string; title: string; category: string; image?: string; meta: string };
const PAGE = 9;

/** Filter kategori + toggle Grid/Daftar (tersimpan di ?kategori=&tampilan=) + "Muat lebih banyak" (9 per halaman). */
export function ProjectsBrowser({ items }: { items: ProjectCardData[] }) {
  const q = useQueryParams();
  const [shown, setShown] = useState(PAGE);
  const categories = [...new Set(items.map((i) => i.category).filter(Boolean))];
  const kat = q.get("kategori");
  const active = kat && categories.includes(kat) ? kat : "";
  const view = q.get("tampilan") === "daftar" ? "daftar" : "grid";
  const list = active ? items.filter((i) => i.category === active) : items;
  const visible = list.slice(0, shown);

  const pick = (c: string) => {
    q.set({ kategori: c || null });
    setShown(PAGE);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
          <Chip active={!active} onClick={() => pick("")} className="min-h-11">Semua</Chip>
          {categories.map((c) => (
            <Chip key={c} active={active === c} onClick={() => pick(c)} className="min-h-11">{c}</Chip>
          ))}
        </div>
        <div className="flex gap-2" role="group" aria-label="Tampilan">
          <Chip active={view === "grid"} onClick={() => q.set({ tampilan: null })} className="min-h-11">Grid</Chip>
          <Chip active={view === "daftar"} onClick={() => q.set({ tampilan: "daftar" })} className="min-h-11">Daftar</Chip>
        </div>
      </div>

      <p className={`label-mono mt-6 text-mute ${active ? "" : "sr-only"}`} aria-live="polite">{list.length} proyek{active ? ` · ${active}` : ""}</p>

      {view === "grid" ? (
        <ul className="mt-8 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p, idx) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`} data-pt-title={p.title} data-cursor="LIHAT" data-tilt className="group block rounded-[20px] outline-offset-8">
                <ParallaxImage
                  vt="card"
                  className="aspect-[424/300] rounded-[20px] bg-ink-2 transition-shadow duration-300 group-hover:shadow-[0_0_0_3px_var(--signal)] group-focus-visible:shadow-[0_0_0_3px_var(--signal)]"
                  overlay={
                    <>
                    <span aria-hidden className="km-shine" />
                    <span className="label-mono absolute bottom-4 left-4 translate-y-2 rounded-full bg-signal px-3.5 py-2 text-ink opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                      Lihat studi kasus
                    </span>
                    </>
                  }
                >
                  {p.image && (
                    <SafeImage
                      src={p.image}
                      alt={`Tampilan proyek ${p.title}`}
                      fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                      priority={idx === 0}
                      loading={idx < 3 ? "eager" : "lazy"}
                      className="object-cover transition-transform duration-[350ms] group-hover:scale-105"
                    />
                  )}
                </ParallaxImage>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="label-mono text-mute">{p.meta}</p>
                    <h2 className="font-display mt-2 line-clamp-2 text-[clamp(1.75rem,2.4vw,34px)] leading-[1.05]">{p.title}</h2>
                  </div>
                  <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-paper/30 transition group-hover:border-signal group-hover:bg-signal group-hover:text-ink">↗</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8">
          <ProjectRows rows={visible.map<ProjectRow>((p) => ({ slug: p.slug, title: p.title, image: p.image, meta: p.meta }))} />
        </div>
      )}

      {list.length === 0 && <p className="mt-10 border-y border-line py-10 text-mute">Belum ada proyek di kategori ini.</p>}
      {list.length > shown && (
        <div className="mt-14 flex justify-center">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            className="inline-flex h-[52px] items-center gap-2 rounded-full border border-paper/30 px-8 font-semibold transition hover:border-paper"
          >
            Muat lebih banyak <span aria-hidden>↓</span>
          </button>
        </div>
      )}
    </div>
  );
}
