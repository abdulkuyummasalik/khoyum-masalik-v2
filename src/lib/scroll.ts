"use client";
// Penyimpan instance Lenis + helper scroll ke section.
type LenisLike = {
  scrollTo: (t: HTMLElement | number, o?: { offset?: number }) => void;
  stop: () => void;
  start: () => void;
};
let lenis: LenisLike | null = null;
export const setLenis = (l: LenisLike | null) => {
  lenis = l;
};
export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();

export function scrollToId(id: string): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  if (lenis) lenis.scrollTo(el, { offset: -72 });
  else el.scrollIntoView({ behavior: "smooth", block: "start" });
  return true;
}

export function scrollTop() {
  if (lenis) lenis.scrollTo(0);
  else window.scrollTo({ top: 0, behavior: "smooth" });
}
