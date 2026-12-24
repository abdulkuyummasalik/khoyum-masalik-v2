"use client";
// "Interaksi pertama" (scroll, wheel, sentuh, tombol, klik). Efek yang meredupkan teks (kata pernyataan, baris timeline)
// baru dipasang setelah ini: sebelum ada interaksi halaman statis penuh (kontras teks terukur benar oleh audit
// aksesibilitas, tidak ada keadaan setengah-redup saat pertama dimuat).
const EVENTS = ["scroll", "wheel", "touchstart", "pointerdown", "keydown"] as const;
let fired = false;
const waiting = new Set<() => void>();
let installed = false;

const fire = () => {
  if (fired) return;
  fired = true;
  EVENTS.forEach((e) => window.removeEventListener(e, fire));
  waiting.forEach((f) => f());
  waiting.clear();
};

/** Jalankan `fn` saat interaksi pertama (atau segera bila sudah terjadi). Mengembalikan fungsi pembatal. */
export function onFirstInput(fn: () => void): () => void {
  if (fired) {
    fn();
    return () => {};
  }
  if (!installed) {
    installed = true;
    EVENTS.forEach((e) => window.addEventListener(e, fire, { passive: true, once: true }));
  }
  waiting.add(fn);
  return () => waiting.delete(fn);
}
