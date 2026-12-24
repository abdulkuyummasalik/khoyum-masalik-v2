"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

export type Testi = { name: string; role?: string; quote: string; avatar?: string; highlight?: string };

/** Kutipan: 3 kata terakhir diberi blok highlighter (teks ink di atas signal). */
function Quote({ text, highlight }: { text: string; highlight?: string }) {
  const h = highlight?.trim();
  const at = h ? text.toLowerCase().indexOf(h.toLowerCase()) : -1;
  if (h && at >= 0) {
    return (
      <>
        {text.slice(0, at)}
        <mark className="bg-signal px-[0.12em] text-ink [box-decoration-break:clone]">{text.slice(at, at + h.length)}</mark>
        {text.slice(at + h.length)}
      </>
    );
  }
  const words = text.trim().split(/\s+/);
  const n = Math.min(3, Math.max(1, Math.floor(words.length / 4)));
  return (
    <>
      {words.slice(0, -n).join(" ")}{" "}
      <mark className="bg-signal px-[0.12em] text-ink [box-decoration-break:clone]">{words.slice(-n).join(" ")}</mark>
    </>
  );
}

/** Slider testimoni: auto-geser 7 detik, berhenti saat hover/fokus atau reduced-motion. */
export function TestimonialSlider({ items }: { items: Testi[] }) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = items.length;
  const dragX = useRef<number | null>(null);

  useEffect(() => {
    if (reduced || paused || n < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 7000);
    return () => clearInterval(t);
  }, [reduced, paused, n]);

  const cur = items[i];
  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="Testimoni"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      // Geser (mouse/sentuh) untuk berpindah testimoni; kursor kustom menampilkan label "GESER".
      data-cursor={n > 1 ? "GESER" : undefined}
      style={{ touchAction: "pan-y" }}
      onPointerDown={(e) => { dragX.current = e.clientX; }}
      onPointerUp={(e) => {
        const d = dragX.current === null ? 0 : e.clientX - dragX.current;
        dragX.current = null;
        if (n > 1 && Math.abs(d) > 50) setI((v) => (v + (d < 0 ? 1 : n - 1)) % n);
      }}
      onPointerCancel={() => { dragX.current = null; }}
    >
      <div key={i} className="km-fade relative">
        <span aria-hidden className="font-serif-i pointer-events-none block h-[0.5em] text-[clamp(7rem,14vw,200px)] leading-none text-signal">“</span>
        <blockquote className="font-serif-i mt-4 text-[clamp(2rem,5.4vw,78px)] leading-[1.1]">
          <Quote text={cur.quote} highlight={cur.highlight} />
        </blockquote>
        <figcaption className="mt-10 flex items-center gap-4">
          {cur.avatar && (
            <Image src={cur.avatar} alt="" width={56} height={56} loading="lazy" className="h-14 w-14 rounded-full object-cover" />
          )}
          <span>
            <span className="block text-lg font-semibold">{cur.name}</span>
            {cur.role && <span className="label-mono text-paper-mute">{cur.role}</span>}
          </span>
        </figcaption>
      </div>

      {n > 1 && (
        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <div className="flex">
            {items.map((t, k) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setI(k)}
                aria-label={`Testimoni ${k + 1}: ${t.name}`}
                aria-current={k === i}
                className="group flex h-11 w-11 items-center justify-center"
              >
                <span className={`block h-[3px] w-8 transition-colors ${k === i ? "bg-ink" : "bg-ink/25 group-hover:bg-ink/50"}`} />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {(["←", "→"] as const).map((a, d) => (
              <button
                key={a}
                type="button"
                onClick={() => setI((v) => (v + (d ? 1 : n - 1)) % n)}
                aria-label={d ? "Testimoni berikutnya" : "Testimoni sebelumnya"}
                className="grid h-12 w-12 place-items-center rounded-full border border-ink/30 text-xl transition hover:bg-ink hover:text-paper"
              >
                {a}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
