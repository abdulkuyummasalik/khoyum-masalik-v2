// Logika form murni: nilai awal, pembersihan sebelum simpan, dan validasi. Diuji unit.
import { slugTaken } from "@/lib/collections";
import type { CollectionConfig, Field } from "./schema";

export type Values = Record<string, unknown>;

export const MAX_TAGS = 20;
export const MAX_LINES = 30;
export const MAX_GALLERY = 8;
export const MAX_RESULTS = 3;
export const HEX_RE = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b/gi;

/** "#" atau kosong = tidak ada tautan. */
export const cleanUrl = (v: unknown): string => {
  const s = typeof v === "string" ? v.trim() : "";
  return s === "#" ? "" : s;
};
export const isHttpUrl = (v: string) => /^https?:\/\/\S+$/i.test(v);
export const isSlug = (v: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v);

const s = (v: unknown) => (typeof v === "string" ? v : "");
const strList = (v: unknown, limit: number, max = 200): string[] =>
  (Array.isArray(v) ? v : []).map((x) => s(x).trim().slice(0, max)).filter(Boolean).slice(0, limit);

/** Nilai awal form: bawaan koleksi + data entri (bila mengedit). Field luar skema dibiarkan (tidak dikirim lagi). */
export function initialValues(cfg: CollectionConfig, row?: Values | null): Values {
  const base: Values = { ...cfg.defaults };
  for (const f of cfg.fields) {
    if (base[f.key] !== undefined) continue;
    base[f.key] = f.type === "switch" ? false : f.type === "number" ? "" : f.type === "tags" || f.type === "lines" || f.type === "paragraphs" || f.type === "images" || f.type === "results" ? [] : "";
  }
  if (!row) return base;
  const out = { ...base };
  for (const f of cfg.fields) {
    const v = row[f.key];
    if (v === undefined || v === null) continue;
    // `published` hilang di data lama = true.
    out[f.key] = v;
  }
  if (cfg.fields.some((f) => f.key === "published") && row.published === undefined) out.published = true;
  // Isi blog lama bisa berupa array paragraf.
  if (Array.isArray(out.content)) out.content = (out.content as unknown[]).map(s).join("\n\n");
  return out;
}

/** Bersihkan nilai form untuk disimpan: trim, batasi panjang, "#"→"", buang entri kosong. */
export function cleanValues(cfg: CollectionConfig, values: Values): Values {
  const out: Values = {};
  for (const f of cfg.fields) {
    const v = values[f.key];
    switch (f.type) {
      case "text": case "textarea": case "select": case "palette": case "slug": case "date":
        out[f.key] = s(v).trim().slice(0, f.max ?? 500);
        break;
      case "content":
        out[f.key] = s(v).replace(/\r\n/g, "\n").trim().slice(0, f.max ?? 60000);
        break;
      case "url":
        out[f.key] = cleanUrl(v).slice(0, 500);
        break;
      case "image":
        out[f.key] = cleanUrl(v).slice(0, 600);
        break;
      case "images":
        out[f.key] = strList(v, MAX_GALLERY, 600).filter((u) => u !== "#");
        break;
      case "number": {
        const n = typeof v === "number" ? v : Number(s(v).trim());
        out[f.key] = s(v).trim() === "" || !Number.isFinite(n) ? null : Math.round(n);
        break;
      }
      case "switch":
        out[f.key] = v === true;
        break;
      case "tags":
        out[f.key] = [...new Set(strList(v, MAX_TAGS, 40))];
        break;
      case "lines":
        out[f.key] = strList(v, MAX_LINES, 400);
        break;
      case "paragraphs":
        out[f.key] = strList(v, MAX_LINES, 3000);
        break;
      case "results":
        out[f.key] = (Array.isArray(v) ? v : [])
          .map((r) => ({ n: s((r as Values)?.n).trim().slice(0, 20), l: s((r as Values)?.l).trim().slice(0, 60) }))
          .filter((r) => r.n || r.l)
          .slice(0, MAX_RESULTS);
        break;
    }
  }
  // `order` kosong → dibuang dari payload (jangan menimpa dengan null).
  for (const f of cfg.fields) if (f.type === "number" && out[f.key] === null) delete out[f.key];
  return cfg.prepare ? cfg.prepare(out) : out;
}

export type Errors = Record<string, string>;

/** Validasi nilai yang SUDAH dibersihkan. `rows` = entri lain di koleksi (untuk cek slug unik). */
export function validate(cfg: CollectionConfig, cleaned: Values, ctx: { rows: { id: string; slug?: string }[]; selfId?: string }): Errors {
  const e: Errors = {};
  for (const f of cfg.fields) {
    const v = cleaned[f.key];
    const label = f.label.replace(/\s*\(.*\)$/, "");
    if (f.required && (v === undefined || v === "" || (Array.isArray(v) && !v.length))) {
      e[f.key] = `${label} wajib diisi.`;
      continue;
    }
    if (f.type === "url" && typeof v === "string" && v && !isHttpUrl(v)) e[f.key] = "Tautan harus diawali http:// atau https://.";
    if (f.type === "image" && typeof v === "string" && v && !(isHttpUrl(v) || v.startsWith("/"))) e[f.key] = "URL gambar tidak valid.";
    if (f.type === "slug" && typeof v === "string" && v) {
      if (!isSlug(v)) e[f.key] = "Slug hanya huruf kecil, angka, dan tanda hubung.";
      else if (slugTaken(v, ctx.rows, ctx.selfId)) e[f.key] = "Slug sudah dipakai entri lain.";
    }
    if (f.type === "number" && typeof v === "number" && (v < 0 || v > 9999)) e[f.key] = "Isi angka 0–9999.";
    if (f.type === "results" && Array.isArray(v) && v.some((r) => !!r.n !== !!r.l)) e[f.key] = "Isi angka dan keterangan hasil secara lengkap.";
  }
  return { ...(cfg.check ? cfg.check(cleaned) : {}), ...e };
}

/** Apakah form berubah dari kondisi awal? */
export const isDirty = (a: Values, b: Values): boolean => JSON.stringify(a) !== JSON.stringify(b);

/** Field pertama yang bermasalah, urut sesuai form (untuk fokus/gulir). */
export const firstErrorKey = (fields: Field[], errors: Errors): string | undefined => fields.find((f) => errors[f.key])?.key;

/** Kode warna hex yang ada di teks palet (unik, huruf kecil). */
export const paletteSwatches = (text: string): string[] => [...new Set((text.match(HEX_RE) ?? []).map((h) => h.toLowerCase()))];

/** Urutan 1..n untuk daftar yang sudah terurut; kembalikan hanya entri yang nilainya berubah. */
export function renumber(ids: string[], current: Record<string, number | undefined>): { id: string; order: number }[] {
  return ids.map((id, i) => ({ id, order: i + 1 })).filter((x) => current[x.id] !== x.order);
}

/** Pindahkan item pada indeks `i` sebesar `dir` (−1 naik, +1 turun); array baru. */
export function move<T>(list: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= list.length) return list;
  const out = [...list];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

/** Kunci order berikutnya untuk entri baru. */
export const nextOrder = (rows: Record<string, unknown>[]): number =>
  rows.reduce((m, r) => (typeof r.order === "number" && r.order > m ? r.order : m), 0) + 1;
