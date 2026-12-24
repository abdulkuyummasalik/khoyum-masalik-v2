// Atribut data-* untuk parallax berlapis (aman dipakai di server component). Dibaca oleh lib/motion-effects.ts (desktop,
// GSAP, satu timeline per section) dan lib/motion-lite.ts (HP, hanya sumbu y). Lihat docs/MOTION.md.
export type LayerOpts = {
  /** -1..1 pada sumbu y. >0 tertinggal (di belakang), <0 lebih cepat (di depan). */
  depth?: number;
  /** -1..1 pada sumbu x. */
  x?: number;
  /** Derajat rotasi pada ujung scroll (tidak dipakai di HP). */
  rotate?: number;
  /** Selisih skala (mis. 0.1 → 1 ke 1,1). */
  scale?: number;
  /** 0..1: hero memudar keluar; section memudar masuk. */
  fade?: number;
  /** Ikut di HP (mesin ringan, hanya sumbu y). Batasi 2-3 per section. */
  lite?: boolean;
};

export function layerAttrs(o: LayerOpts = {}): Record<string, string> {
  const a: Record<string, string> = { "data-layer": "" };
  if (o.depth) a["data-depth"] = String(o.depth);
  if (o.x) a["data-x"] = String(o.x);
  if (o.rotate) a["data-rot"] = String(o.rotate);
  if (o.scale) a["data-scale"] = String(o.scale);
  if (o.fade) a["data-fade"] = String(o.fade);
  if (o.lite) a["data-lite"] = "";
  return a;
}
