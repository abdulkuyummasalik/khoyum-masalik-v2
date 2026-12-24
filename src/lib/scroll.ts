"use client";
import { EASE, prefersReduced } from "@/lib/motion";

// Penyimpan instance Lenis + helper scroll ke section. Navbar/menu/palette/BackToTop semua lewat sini.
type LenisLike = {
  scrollTo: (t: HTMLElement | number, o?: { offset?: number; duration?: number; easing?: (t: number) => number }) => void;
  stop: () => void;
  start: () => void;
};
let lenis: LenisLike | null = null;
/** Tinggi navbar tetap (px) yang dikompensasi saat scroll ke anchor. */
export const NAV_OFFSET = 72;

export const setLenis = (l: LenisLike | null) => {
  lenis = l;
};
export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();

const smooth = (): ScrollBehavior => (prefersReduced() ? "auto" : "smooth");

export function scrollToId(id: string): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  // Target numerik (bukan elemen): Lenis menambahkan scroll-padding-top html (6rem) bila diberi elemen, sehingga mendarat terlalu rendah.
  if (lenis) lenis.scrollTo(Math.max(0, el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET), { duration: 1.3, easing: EASE.fn });
  else el.scrollIntoView({ behavior: smooth(), block: "start" });
  return true;
}

export function scrollTop() {
  if (lenis) lenis.scrollTo(0, { duration: 1.3, easing: EASE.fn });
  else window.scrollTo({ top: 0, behavior: smooth() });
}
