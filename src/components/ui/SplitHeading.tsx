"use client";
import { useEffect, useRef } from "react";

export type HeadingPart = { text: string; kind?: "serif" | "mark" | "italic" };

/**
 * Judul dengan split-text mask: tiap kata naik dari bawah topeng saat masuk viewport (sekali jalan).
 * Konten tetap terlihat tanpa JS / reduced-motion / di atas lipatan (status "armed" hanya diberikan
 * bila elemen masih di bawah layar). Animasi hanya transform.
 * `kind="serif"`: Instrument Serif italic warna signal; `kind="italic"`: serif italic warna teks (aman di latar paper); `kind="mark"`: serif italic di blok highlighter.
 */
export function SplitHeading({
  parts,
  as: Tag = "h2",
  className = "",
  id,
  scrub = false,
}: {
  parts: HeadingPart[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  id?: string;
  /** Pernyataan yang terisi kata demi kata mengikuti scroll (data-m="words"), menggantikan reveal topeng. */
  scrub?: boolean;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || scrub || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return; // sudah terlihat
    el.dataset.reveal = "armed";
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.reveal = "shown";
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [scrub]);

  let n = 0;
  return (
    <Tag ref={ref as React.Ref<never>} id={id} data-m={scrub ? "words" : undefined} className={`font-display ${className}`}>
      {parts.map((p, pi) =>
        p.text.split(/\s+/).filter(Boolean).map((w, wi) => {
          const style = { ["--i" as string]: n++ } as React.CSSProperties;
          const inner =
            p.kind === "mark" ? (
              <span className="font-serif-i inline-block bg-signal px-[0.16em] text-ink">{w}</span>
            ) : p.kind === "italic" ? (
              <span className="font-serif-i">{w}</span>
            ) : p.kind === "serif" ? (
              <span className="font-serif-i text-signal">{w}</span>
            ) : (
              w
            );
          if (scrub)
            return (
              <span key={`${pi}-${wi}`}>
                <span data-w className="inline-block">{inner}</span>{" "}
              </span>
            );
          return (
            <span key={`${pi}-${wi}`}>
              <span className="split-word">
                <span className="split-in" style={style}>{inner}</span>
              </span>{" "}
            </span>
          );
        }),
      )}
    </Tag>
  );
}
