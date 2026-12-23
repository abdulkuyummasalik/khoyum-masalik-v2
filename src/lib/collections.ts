// Helper murni (tanpa server-only) untuk koleksi konten: status terbit, urutan, slug unik.
// Dipakai situs publik (pembaca konten) dan admin (tabel & form), serta diuji unit.

export type Orderable = { order?: unknown; orderId?: unknown; createdAt?: unknown; [k: string]: unknown };

/** `published` yang tidak ada dianggap true (data lama tetap tampil). Hanya `false` yang menyembunyikan. */
export const isPublished = (row: { published?: unknown } | null | undefined): boolean => !!row && row.published !== false;

export const publishedOnly = <T extends { published?: unknown }>(rows: T[]): T[] => rows.filter(isPublished);

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const time = (v: unknown): number => (typeof v === "number" ? v : typeof v === "string" ? Date.parse(v) || 0 : 0);

/** Nilai urut: `order`, jatuh ke `orderId` (data lama). null bila tidak ada. */
export const orderOf = (r: Orderable): number | null => num(r.order) ?? num(r.orderId);

/**
 * Urut menaik menurut `order`. Entri tanpa order ditaruh setelah yang punya order, lalu diurut `createdAt` terbaru
 * dulu (perilaku lama). Stabil dan tidak mengubah array asli.
 */
export function sortByOrder<T extends Orderable>(rows: T[]): T[] {
  return rows
    .map((r, i) => ({ r, i }))
    .sort((a, b) => {
      const oa = orderOf(a.r);
      const ob = orderOf(b.r);
      if (oa !== null && ob !== null) return oa - ob || a.i - b.i;
      if (oa !== null) return -1;
      if (ob !== null) return 1;
      return time(b.r.createdAt) - time(a.r.createdAt) || a.i - b.i;
    })
    .map((x) => x.r);
}

/** Terbit saja, lalu diurutkan. */
export const visibleRows = <T extends Orderable & { published?: unknown }>(rows: T[]): T[] => sortByOrder(publishedOnly(rows));

/** Karya beranda: yang `featured` (maks `max`); bila tak ada satu pun, `max` entri pertama. */
export function pickFeatured<T extends { featured?: unknown }>(rows: T[], max = 6): T[] {
  const f = rows.filter((r) => r.featured === true);
  return (f.length ? f : rows).slice(0, max);
}

/** Slug dari judul: huruf kecil, tanpa aksen, pemisah "-". */
export const slugify = (s: string): string =>
  s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** Slug unik terhadap `taken`: "a" → "a-2" → "a-3"… String kosong tetap kosong. */
export function uniqueSlug(base: string, taken: Iterable<string>): string {
  const set = new Set(taken);
  const s = slugify(base);
  if (!s || !set.has(s)) return s;
  for (let n = 2; ; n++) if (!set.has(`${s}-${n}`)) return `${s}-${n}`;
}

/** Apakah slug sudah dipakai entri lain (selain `selfId`)? */
export const slugTaken = (slug: string, rows: { id: string; slug?: string }[], selfId?: string): boolean =>
  rows.some((r) => r.id !== selfId && r.slug === slug);
