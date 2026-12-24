"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

export type Tile = { slug: string; title: string; label: string; src: string };

/**
 * Grid asimetris: kolom 1 = tile besar, kolom 2 = dua tile, kolom 3 = dua tile (radius 24).
 * Tile yang dihover/fokus mendapat ring signal; lingkaran "LIHAT" mengikuti kursor (hanya desktop).
 * Di HP: satu kolom tanpa lingkaran.
 */
export function GalleryTiles({ tiles }: { tiles: Tile[] }) {
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const [active, setActive] = useState<string | null>(null);
  const [broken, setBroken] = useState<Record<string, boolean>>({});
  const dot = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, raf: 0 });

  useEffect(() => {
    const p = pos.current;
    return () => cancelAnimationFrame(p.raf);
  }, []);

  const onMove = (e: React.MouseEvent) => {
    const p = pos.current;
    p.x = e.clientX;
    p.y = e.clientY;
    if (!p.raf)
      p.raf = requestAnimationFrame(() => {
        p.raf = 0;
        if (dot.current) dot.current.style.transform = `translate3d(${p.x - 48}px, ${p.y - 48}px, 0)`;
      });
  };

  const cols = [tiles.slice(0, 1), tiles.slice(1, 3), tiles.slice(3, 5)].filter((c) => c.length);

  const tile = (t: Tile, priority: boolean) => (
    <Link
      key={t.slug}
      href={`/gallery/${t.slug}`}
      data-pt-title={t.title}
      onMouseEnter={() => setActive(t.slug)}
      onFocus={() => setActive(t.slug)}
      onBlur={() => setActive(null)}
      data-m="pimg"
      data-vt
      className={`group relative block min-h-[320px] flex-1 overflow-hidden rounded-3xl bg-ink-2 outline-offset-4 transition-shadow duration-300 ${
        active === t.slug ? "ring-2 ring-signal" : ""
      }`}
    >
      {t.src && !broken[t.slug] && (
        <div className="m-pimg-inner">
        <Image
          src={t.src}
          alt={t.title}
          fill
          sizes="(min-width: 1024px) 33vw, 100vw"
          loading={priority ? "eager" : "lazy"}
          onError={() => setBroken((b) => ({ ...b, [t.slug]: true }))}
          className="object-cover transition-transform duration-[350ms] group-hover:scale-105"
        />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 p-6">
        <p className="label-mono text-paper/70">{t.label}</p>
        <p className="font-display mt-1 text-[clamp(1.75rem,2.6vw,38px)]">{t.title}</p>
      </div>
    </Link>
  );

  return (
    <div
      onMouseMove={canHover ? onMove : undefined}
      onMouseLeave={() => setActive(null)}
      className={`grid gap-5 ${cols.length === 3 ? "lg:grid-cols-[1.3fr_1fr_1fr]" : cols.length === 2 ? "lg:grid-cols-2" : ""} lg:h-[680px]`}
    >
      {cols.map((c, ci) => (
        <div key={ci} className="flex flex-col gap-5">
          {c.map((t) => tile(t, false))}
        </div>
      ))}
      {canHover && (
        <div
          ref={dot}
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 z-50 grid h-24 w-24 place-items-center rounded-full bg-signal text-ink transition-opacity duration-200"
          style={{ opacity: active ? 1 : 0, transform: "translate3d(-999px,-999px,0)" }}
        >
          <span className="label-mono">Lihat</span>
        </div>
      )}
    </div>
  );
}
