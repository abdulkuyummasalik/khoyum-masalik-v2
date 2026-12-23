"use client";
import { useEffect } from "react";
import { setLenis } from "@/lib/scroll";

/** Lenis: hanya klien, dimuat dinamis setelah hidrasi; mati saat reduced-motion atau layar sentuh. */
export function SmoothScroll() {
  useEffect(() => {
    const off =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(pointer: coarse)").matches;
    if (off) return;
    let raf = 0;
    let destroyed = false;
    let instance: { raf: (t: number) => void; destroy: () => void } | null = null;
    import("lenis").then(({ default: Lenis }) => {
      if (destroyed) return;
      const l = new Lenis({ lerp: 0.1, smoothWheel: true });
      instance = l;
      setLenis(l);
      document.documentElement.classList.add("lenis");
      const loop = (t: number) => {
        l.raf(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    });
    return () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      instance?.destroy();
      setLenis(null);
      document.documentElement.classList.remove("lenis");
    };
  }, []);
  return null;
}
