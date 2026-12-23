"use client";
import { useEffect, useRef } from "react";

/**
 * Kursor kustom (hanya pointer halus, bukan reduced-motion): titik + cincin dengan lag (mix-blend-mode: difference),
 * dan lingkaran berlabel ("LIHAT"/"BUKA"/"SALIN") di atas elemen ber-atribut data-cursor="LABEL".
 * Kursor asli disembunyikan hanya saat kursor kustom aktif. Hanya transform; rAF berhenti saat diam.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const tagText = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine) and (hover: hover)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;
    const html = document.documentElement;
    const d = dot.current!;
    const r = ring.current!;
    const t = tag.current!;
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0, visible = false;

    const loop = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      r.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      t.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.2 ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const show = (v: boolean) => {
      if (v === visible) return;
      visible = v;
      html.classList.toggle("km-cursor-on", v);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!visible) { rx = x; ry = y; show(true); }
      d.style.transform = `translate3d(${x}px,${y}px,0)`;
      kick();
    };
    const over = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("[data-cursor]");
      const label = el?.getAttribute("data-cursor");
      if (label && tagText.current) tagText.current.textContent = label;
      html.classList.toggle("km-cursor-label", !!label);
      const interactive = !!(e.target as Element | null)?.closest?.("a,button,[role=button],summary");
      html.classList.toggle("km-cursor-hover", interactive && !label);
    };
    const leave = () => show(false);

    html.classList.add("km-cursor");
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("mouseover", over, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("mouseover", over);
      document.documentElement.removeEventListener("mouseleave", leave);
      html.classList.remove("km-cursor", "km-cursor-on", "km-cursor-label", "km-cursor-hover");
    };
  }, []);

  return (
    <div className="km-cursor-layer" aria-hidden>
      <div className="km-cur-blend">
        <div ref={dot} className="km-cur-dot"><i /></div>
        <div ref={ring} className="km-cur-ring"><i /></div>
      </div>
      <div ref={tag} className="km-cur-tag"><b><span ref={tagText} className="font-display">LIHAT</span></b></div>
    </div>
  );
}
