// Penghitung progres preloader (murni, bisa diuji). Progres = jumlah bobot tugas NYATA yang sudah selesai; angka yang
// ditampilkan mengikutinya dengan interpolasi halus, tidak pernah mundur, dan tidak mencapai 100 sebelum tugas selesai
// (kecuali batas maksimum terlewati). Lihat components/effects/Preloader.tsx dan docs/MOTION.md.
import { PRELOAD } from "@/lib/motion";

export const PRELOAD_TASKS = [
  { id: "fonts", weight: 25, label: "Memuat font" },
  { id: "image", weight: 20, label: "Menyiapkan gambar" },
  { id: "load", weight: 15, label: "Memuat halaman" },
  { id: "motion", weight: 25, label: "Menyiapkan efek" },
  { id: "data", weight: 15, label: "Menyiapkan konten" },
] as const;

export type PreloadTaskId = (typeof PRELOAD_TASKS)[number]["id"];

const TOTAL = PRELOAD_TASKS.reduce((n, t) => n + t.weight, 0);

/** Progres nyata 0..100 dari tugas yang sudah selesai. */
export function rawProgress(done: ReadonlySet<PreloadTaskId>): number {
  return (PRELOAD_TASKS.reduce((n, t) => n + (done.has(t.id) ? t.weight : 0), 0) / TOTAL) * 100;
}

/** Label tugas yang sedang berjalan (tugas pertama yang belum selesai); mendekati selesai → "Hampir siap". */
export function currentLabel(done: ReadonlySet<PreloadTaskId>): string {
  if (rawProgress(done) >= 85) return "Hampir siap";
  return PRELOAD_TASKS.find((t) => !done.has(t.id))?.label ?? "Hampir siap";
}

/**
 * Angka tampilan berikutnya. `goal` = min(progres nyata, batas waktu minimum): animasi tak lebih cepat dari `min` ms,
 * dan tak pernah lebih jauh dari progres nyata. `forced` (batas maksimum lewat) membuka batas ke 100.
 * Monoton: hasil tidak pernah lebih kecil dari `prev`.
 */
export function nextDisplay(prev: number, o: { raw: number; elapsed: number; dt: number; forced?: boolean; min?: number }): number {
  const min = o.min ?? PRELOAD.min;
  const cap = Math.min(100, (Math.max(0, o.elapsed) / min) * 100);
  const goal = o.forced ? 100 : Math.min(o.raw, cap);
  if (goal <= prev) return prev;
  const next = prev + (goal - prev) * (1 - Math.exp(-Math.max(0, o.dt) / 70));
  return goal - next < 0.35 ? goal : next;
}

/** Selesai bila angka mencapai 100 (preloader boleh membuka panel). */
export const isComplete = (display: number): boolean => display >= 100;

/** Milestone yang diumumkan ke pembaca layar: hanya 0, 50, 100. */
export function milestone(display: number): 0 | 50 | 100 {
  return display >= 100 ? 100 : display >= 50 ? 50 : 0;
}
