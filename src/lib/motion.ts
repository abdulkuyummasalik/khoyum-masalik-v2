// Konstanta dan util gerak bersama (murni, aman diimpor di server maupun klien).
// Semua animasi (CSS, WAAPI, GSAP) memakai easing/durasi di sini agar terasa seragam. Lihat docs/MOTION.md.

/** Easing standar: keluar cepat, mendarat halus (setara cubic-bezier(.22,1,.36,1), "expo out" ringan). */
export const EASE = {
  css: "cubic-bezier(0.22, 1, 0.36, 1)",
  gsap: "expo.out",
  inOut: "power3.inOut",
  /** Fungsi untuk Lenis / hitungan manual (t: 0..1). */
  fn: (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
} as const;

/** Durasi dalam detik (GSAP) — hover 0,3 dtk, reveal 0,9 dtk, entrance 1,1 dtk. */
export const DUR = { hover: 0.3, reveal: 0.9, enter: 1.1, scroll: 1.3 } as const;
/** Jeda antar-elemen (detik). */
export const STAGGER = { chars: 0.045, items: 0.09, words: 0.12 } as const;

export type MotionMode = "off" | "lite" | "full";

const REDUCED = "(prefers-reduced-motion: reduce)";
const FINE = "(pointer: fine) and (hover: hover)";
const WIDE = "(min-width: 768px)";

export const prefersReduced = (): boolean => typeof window !== "undefined" && window.matchMedia(REDUCED).matches;

/**
 * Tingkat gerak untuk perangkat ini:
 *  - "off"  : reduced-motion → tanpa parallax, scrub, sticky-stack, tilt, skew; konten statis.
 *  - "lite" : layar sentuh atau sempit → reveal sekali jalan, scrub teks, garis timeline; tanpa pin/tilt/skew/parallax.
 *  - "full" : desktop (pointer halus, lebar ≥ 768) → semua efek.
 */
export function motionMode(): MotionMode {
  if (typeof window === "undefined" || prefersReduced()) return "off";
  return window.matchMedia(FINE).matches && window.matchMedia(WIDE).matches ? "full" : "lite";
}

/** Di bawah lipatan? Elemen yang sudah terlihat saat dimuat tidak disembunyikan (tanpa flash, LCP aman). */
export const isBelowFold = (el: Element, ratio = 0.92): boolean => el.getBoundingClientRect().top > window.innerHeight * ratio;
