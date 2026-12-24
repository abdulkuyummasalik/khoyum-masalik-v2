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

/**
 * Sudah dihidrasi React? Elemen hasil server yang belum dihidrasi (mis. di dalam batas Suspense yang masih streaming)
 * TIDAK boleh diubah atributnya (data-*, style): React akan melaporkan "hydration mismatch". React menempelkan kunci
 * `__reactFiber$…` pada setiap elemen yang sudah dihidrasi; mesin gerak hanya mengikat elemen seperti itu.
 */
export const isHydrated = (el: Element): boolean => Object.keys(el).some((k) => k.startsWith("__reactFiber$"));

/** Di bawah lipatan? Elemen yang sudah terlihat saat dimuat tidak disembunyikan (tanpa flash, LCP aman). */
export const isBelowFold = (el: Element, ratio = 0.92): boolean => el.getBoundingClientRect().top > window.innerHeight * ratio;

/**
 * Parallax berlapis ("exploded layers"). SATU tempat untuk menurunkan intensitas: ubah `intensity`
 * (0 = semua lapisan diam, 1 = bawaan) atau pengali per jenis. Nilai `depth` per elemen (-1..1) dikalikan angka ini.
 * depth > 0 = lapisan tertinggal (terasa di belakang), depth < 0 = lapisan lebih cepat dari scroll (terasa di depan).
 */
export const LAYERS = {
  intensity: 1,
  /** Hero: pergeseran vertikal maksimum untuk depth 1 (× tinggi viewport). */
  hero: 0.5,
  /** Section lain: pergeseran ± untuk depth 1 (× tinggi viewport), tengah section = posisi asli. */
  section: 0.16,
  /** Pergeseran horizontal untuk x = 1 (× lebar viewport). */
  x: 0.14,
  /** HP/sentuh (mesin ringan): hanya sumbu y, jauh lebih kecil (× tinggi viewport). */
  lite: 0.06,
  /** Kehalusan scrub GSAP (detik). */
  scrub: 0.6,
} as const;

/** Preloader: durasi minimum agar animasinya terbaca, batas maksimum agar halaman tidak tertahan (ms). */
export const PRELOAD = { min: 1400, max: 4000, panel: 650, panelStagger: 90 } as const;

/** Transisi halaman (ms): tutup ±400 + tahan ±80 + buka ±400 (+ waktu render halaman) ≤ 1000, batas tunggu halaman tujuan 2500. */
export const PT = { close: 400, hold: 80, open: 400, wait: 2500, fade: 150 } as const;
