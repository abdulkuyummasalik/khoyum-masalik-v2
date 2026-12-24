"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

export type ProjectRow = { slug: string; title: string; meta: string; image?: string };

/**
 * Daftar proyek: hover = latar signal, teks ink, geser 24px, panah muncul, dan kartu pratinjau
 * (miring 4°) yang mengikuti kursor. Kartu pratinjau hanya di perangkat dengan hover + pointer halus.
 */
export function ProjectRows({ rows }: { rows: ProjectRow[] }) {
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const [active, setActive] = useState<number | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const shot = useRef<HTMLDivElement>(null);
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
        if (card.current) card.current.style.transform = `translate3d(${p.x + 28}px, ${p.y - 110}px, 0) rotate(4deg)`;
        // Parallax pratinjau: gambar (dibesarkan 14%) bergeser berlawanan dengan posisi kursor di layar.
        if (shot.current) shot.current.style.transform = `translate3d(${(0.5 - p.x / window.innerWidth) * 26}px, ${(0.5 - p.y / window.innerHeight) * 20}px, 0) scale(1.14)`;
      });
  };

  const current = active !== null ? rows[active] : null;

  return (
    <div onMouseMove={canHover ? onMove : undefined} onMouseLeave={() => setActive(null)}>
      <ul data-m="reveal" className="border-t border-line">
        {rows.map((r, i) => (
          <li key={r.slug} data-m-item className="border-b border-line">
            <Link
              href={`/projects/${r.slug}`}
              data-pt-title={r.title}
              data-cursor="LIHAT"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className="group flex h-[88px] items-center gap-4 text-paper transition-colors duration-300 hover:bg-signal hover:text-ink focus-visible:bg-signal focus-visible:text-ink md:h-[100px] md:gap-8 md:px-6 md:-mx-6"
            >
              <span className="flex w-full items-center gap-4 transition-transform duration-300 md:gap-8 md:group-hover:translate-x-6 md:group-focus-visible:translate-x-6">
                <span className="label-mono w-8 opacity-60 md:w-10">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display min-w-0 flex-1 line-clamp-2 text-[clamp(1.6rem,4.3vw,62px)] md:line-clamp-1">{r.title}</span>
                <span className="label-mono hidden shrink-0 text-right opacity-70 sm:block">{r.meta}</span>
                <span aria-hidden className="shrink-0 text-2xl opacity-60 transition duration-300 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {canHover && (
        <div
          ref={card}
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 z-50 h-[240px] w-[320px] overflow-hidden rounded-2xl border border-paper/15 bg-ink-2 shadow-2xl transition-opacity duration-200"
          style={{ opacity: current?.image ? 1 : 0, transform: "translate3d(-999px,-999px,0)" }}
        >
          {current?.image && (
            <div ref={shot} className="absolute inset-0 will-change-transform" style={{ transform: "scale(1.14)" }}>
              <Image key={current.slug} src={current.image} alt="" fill sizes="320px" loading="lazy" className="object-cover" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
