/** Helper format kecil yang dipakai bersama oleh section dan halaman. */

export const isHttpUrl = (v?: string): v is string => !!v && /^https?:\/\//i.test(v.trim());

export const yearOf = (v?: number | string) => {
  if (v === undefined || v === "") return "";
  const d = typeof v === "number" ? new Date(v) : new Date(String(v));
  return Number.isNaN(d.getTime()) ? String(v) : String(d.getFullYear());
};

/** Buang keterangan panjang dalam kurung ("SEHATI (Sehat dan Bergizi…)") agar judul muat satu baris. */
export const rowTitle = (s: string) => s.replace(/\s*\([^)]{9,}\)\s*/g, " ").trim();

export const readTimeId = (s?: string) => s?.replace(/min read/i, "menit baca").trim() || "";

export const truncate = (s: string, max: number) => (s.length <= max ? s : `${s.slice(0, max - 1).trimEnd()}…`);

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
