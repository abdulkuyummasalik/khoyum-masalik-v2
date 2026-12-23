// Skema koleksi konten untuk admin (config-driven): satu pola CRUD untuk 8 koleksi.
// Nama field sama dengan yang dibaca situs publik (src/lib/content.ts).
import { parseIdDate } from "@/lib/id-date";
import type { SectionId } from "@/lib/sections";

export type FieldType =
  | "text" | "url" | "textarea" | "number" | "select" | "switch" | "tags" | "lines" | "paragraphs"
  | "image" | "images" | "slug" | "results" | "palette" | "date" | "content";

export type Option = { value: string; label: string };
export type Field = {
  key: string;
  label: string;
  type: FieldType;
  group?: string;
  help?: string;
  placeholder?: string;
  required?: boolean;
  max?: number;
  rows?: number;
  options?: Option[];
  /** Saran isian (datalist) untuk teks; digabung dengan nilai yang sudah dipakai entri lain. */
  suggestions?: string[];
  folder?: string;
  /** Lebar penuh (default) atau setengah. */
  half?: boolean;
};

export type CollectionKey = "projects" | "gallery" | "blog" | "testimonials" | "services" | "certificates" | "experience" | "skills";

export type CollectionConfig = {
  key: CollectionKey;
  label: string;
  singular: string;
  /** Bagian di beranda yang diisi koleksi ini. */
  section: SectionId;
  titleKey: string;
  subtitleKey?: string;
  metaKey?: string;
  imageKey?: string;
  categoryKey?: string;
  slugKey?: string;
  hasOrder: boolean;
  /** Daftar diurutkan menurut tanggal (blog), bukan order. */
  dateSortKey?: string;
  /** ID dokumen baru = slug (projects/gallery/blog); selain itu ID otomatis. */
  idFromSlug?: boolean;
  hasFeatured?: boolean;
  /** Hanya satu entri boleh bernilai true pada field ini (mis. layanan unggulan). */
  exclusive?: string;
  /** Jalur halaman publik entri (null = tidak ada halaman sendiri; pakai tautan section). */
  publicPath?: (row: Record<string, unknown>) => string | null;
  /** Nilai bawaan form baru. */
  defaults: Record<string, unknown>;
  fields: Field[];
  /** Normalisasi tambahan sebelum disimpan (mis. susun `period`). */
  prepare?: (v: Record<string, unknown>) => Record<string, unknown>;
  /** Validasi khusus selain aturan per-field. */
  check?: (v: Record<string, unknown>) => Record<string, string>;
  /** Teks pendek untuk kolom meta di daftar. */
  meta?: (row: Record<string, unknown>) => string;
};

const PUB = { key: "published", label: "Tampilkan di situs", type: "switch", group: "Tampilan", help: "Draf tidak muncul di situs." } as const;
const ORDER = { key: "order", label: "Urutan", type: "number", group: "Tampilan", half: true, help: "Angka kecil tampil lebih dulu." } as const;

const str = (v: unknown) => (typeof v === "string" ? v : "");
const pad = (n: number) => String(n).padStart(2, "0");

export const COLLECTIONS: Record<CollectionKey, CollectionConfig> = {
  projects: {
    key: "projects", label: "Proyek", singular: "proyek", section: "karya",
    titleKey: "title", subtitleKey: "category", imageKey: "image", categoryKey: "category", slugKey: "slug",
    hasOrder: true, idFromSlug: true, hasFeatured: true,
    publicPath: (r) => (r.slug ? `/projects/${r.slug}` : null),
    meta: (r) => [str(r.year)].filter(Boolean).join(""),
    defaults: { published: true, featured: false, results: [], tags: [], roles: [], overview: [], gallery: [], liveUrl: "", repoUrl: "" },
    fields: [
      { key: "title", label: "Judul proyek", type: "text", group: "Dasar", required: true, max: 120 },
      { key: "slug", label: "Slug (alamat halaman)", type: "slug", group: "Dasar", required: true, max: 100 },
      { key: "category", label: "Kategori", type: "text", group: "Dasar", half: true, max: 40, suggestions: ["Frontend", "Backend", "Fullstack", "Mobile", "UI/UX"] },
      { key: "year", label: "Tahun", type: "text", group: "Dasar", half: true, max: 4, placeholder: "2026" },
      { key: "description", label: "Ringkasan", type: "textarea", group: "Dasar", max: 300, rows: 2, help: "Satu–dua kalimat untuk kartu proyek." },
      { key: "overview", label: "Deskripsi", type: "paragraphs", group: "Dasar", rows: 6, help: "Pisahkan paragraf dengan baris kosong." },
      { key: "image", label: "Cover", type: "image", group: "Media", folder: "proyek" },
      { key: "gallery", label: "Galeri gambar", type: "images", group: "Media", folder: "proyek", help: "Maksimal 8 gambar." },
      { key: "role", label: "Peran", type: "text", group: "Studi kasus", max: 80, placeholder: "Backend Developer" },
      { key: "roles", label: "Tanggung jawab", type: "lines", group: "Studi kasus", rows: 5, help: "Satu poin per baris." },
      { key: "tags", label: "Teknologi", type: "tags", group: "Studi kasus", help: "Ketik lalu Enter." },
      { key: "techDesc", label: "Catatan teknis", type: "textarea", group: "Studi kasus", max: 600, rows: 3 },
      { key: "challenge", label: "Tantangan", type: "textarea", group: "Studi kasus", max: 800, rows: 3 },
      { key: "solution", label: "Solusi", type: "textarea", group: "Studi kasus", max: 800, rows: 3 },
      { key: "results", label: "Hasil (maksimal 3)", type: "results", group: "Studi kasus", help: "Angka/nilai singkat + keterangan, mis. “40%” — “lebih cepat”." },
      { key: "liveUrl", label: "Tautan situs", type: "url", group: "Tautan", half: true, help: "Kosongkan bila tidak ada." },
      { key: "repoUrl", label: "Tautan repositori", type: "url", group: "Tautan", half: true, help: "Kosongkan bila tidak ada." },
      { key: "featured", label: "Tampilkan di bagian Karya (beranda)", type: "switch", group: "Tampilan", help: "Bila tak ada yang dipilih, 6 proyek pertama dipakai." },
      PUB, ORDER,
    ],
  },
  blog: {
    key: "blog", label: "Tulisan", singular: "tulisan", section: "tulisan",
    titleKey: "title", subtitleKey: "category", imageKey: "image", categoryKey: "category", slugKey: "slug",
    hasOrder: false, dateSortKey: "date", idFromSlug: true,
    publicPath: (r) => (r.slug ? `/blog/${r.slug}` : null),
    meta: (r) => str(r.date),
    defaults: { published: true, tags: [], author: "Khoyum Masalik" },
    prepare: (v) => {
      const out = { ...v };
      if (!str(out.readTime).trim()) {
        const words = str(out.content).split(/\s+/).filter(Boolean).length;
        out.readTime = `${Math.max(1, Math.round(words / 200))} min read`;
      }
      return out;
    },
    fields: [
      { key: "title", label: "Judul", type: "text", group: "Dasar", required: true, max: 140 },
      { key: "slug", label: "Slug (alamat halaman)", type: "slug", group: "Dasar", required: true, max: 100 },
      { key: "category", label: "Kategori", type: "text", group: "Dasar", half: true, max: 40, suggestions: ["Frontend", "Backend", "Performa", "Desain", "Karier"] },
      { key: "date", label: "Tanggal", type: "date", group: "Dasar", half: true },
      { key: "author", label: "Penulis", type: "text", group: "Dasar", max: 80, half: true },
      { key: "readTime", label: "Waktu baca", type: "text", group: "Dasar", max: 20, half: true, placeholder: "5 min read", help: "Kosongkan agar dihitung otomatis." },
      { key: "image", label: "Cover", type: "image", group: "Media", folder: "blog" },
      { key: "excerpt", label: "Kutipan singkat", type: "textarea", group: "Isi", max: 300, rows: 2 },
      { key: "content", label: "Isi tulisan", type: "content", group: "Isi", rows: 14 },
      { key: "tags", label: "Tag", type: "tags", group: "Isi" },
      PUB,
    ],
  },
  gallery: {
    key: "gallery", label: "Galeri", singular: "visual", section: "galeri",
    titleKey: "alt", subtitleKey: "tag0", imageKey: "src", slugKey: "slug",
    hasOrder: true, idFromSlug: true,
    publicPath: (r) => (r.slug ? `/gallery/${r.slug}` : null),
    defaults: { published: true, tags: [] },
    fields: [
      { key: "alt", label: "Judul", type: "text", group: "Dasar", required: true, max: 100 },
      { key: "slug", label: "Slug (alamat halaman)", type: "slug", group: "Dasar", required: true, max: 100 },
      { key: "tags", label: "Kategori / tag", type: "tags", group: "Dasar" },
      { key: "src", label: "Gambar", type: "image", group: "Media", folder: "galeri" },
      { key: "desc", label: "Deskripsi", type: "textarea", group: "Detail", max: 600, rows: 3 },
      { key: "tujuan", label: "Tujuan", type: "textarea", group: "Detail", max: 600, rows: 3 },
      { key: "palet", label: "Palet warna", type: "palette", group: "Detail", max: 400, help: "Kode hex dipisah koma, mis. #0d0d0e, #ff5a1f. Boleh juga uraian teks." },
      { key: "potensi", label: "Potensi penerapan", type: "textarea", group: "Detail", max: 600, rows: 3 },
      PUB, ORDER,
    ],
  },
  testimonials: {
    key: "testimonials", label: "Testimoni", singular: "testimoni", section: "testimoni",
    titleKey: "name", subtitleKey: "role", imageKey: "avatar", hasOrder: true,
    defaults: { published: true },
    fields: [
      { key: "name", label: "Nama", type: "text", group: "Dasar", required: true, max: 80, half: true },
      { key: "role", label: "Jabatan / institusi", type: "text", group: "Dasar", max: 100, half: true },
      { key: "avatar", label: "Foto", type: "image", group: "Media", folder: "testimoni" },
      { key: "quote", label: "Kutipan", type: "textarea", group: "Isi", required: true, max: 500, rows: 4 },
      { key: "highlight", label: "Frasa yang disorot", type: "text", group: "Isi", max: 120, help: "Opsional. Harus persis ada di kutipan; bila kosong, 1–3 kata terakhir disorot." },
      PUB, ORDER,
    ],
    check: (v) => {
      const h = str(v.highlight).trim();
      return h && !str(v.quote).toLowerCase().includes(h.toLowerCase()) ? { highlight: "Frasa tidak ditemukan di kutipan." } : ({} as Record<string, string>);
    },
  },
  services: {
    key: "services", label: "Layanan", singular: "layanan", section: "layanan",
    titleKey: "title", subtitleKey: "link", hasOrder: true, exclusive: "highlighted",
    defaults: { published: true, link: "#kontak", highlighted: false, chips: [] },
    prepare: (v) => ({ ...v, number: pad(Number(v.order) || 0) }),
    fields: [
      { key: "title", label: "Nama layanan", type: "text", group: "Dasar", required: true, max: 80 },
      { key: "desc", label: "Deskripsi", type: "textarea", group: "Dasar", required: true, max: 500, rows: 4 },
      { key: "chips", label: "Tag", type: "tags", group: "Dasar" },
      { key: "link", label: "Tautan tombol", type: "text", group: "Dasar", max: 200, placeholder: "#kontak", help: "Bawaan #kontak. Boleh anchor (#kontak) atau URL." },
      { key: "highlighted", label: "Layanan unggulan (disorot)", type: "switch", group: "Tampilan", help: "Hanya satu; mengaktifkan ini mematikan yang lain." },
      PUB, ORDER,
    ],
  },
  certificates: {
    key: "certificates", label: "Sertifikat", singular: "sertifikat", section: "sertifikat",
    titleKey: "nama", subtitleKey: "kategori", imageKey: "gambar", hasOrder: true,
    meta: (r) => str(r.tanggal_didapatkan),
    defaults: { published: true },
    fields: [
      { key: "nama", label: "Nama sertifikat", type: "text", group: "Dasar", required: true, max: 140 },
      { key: "kategori", label: "Penerbit", type: "text", group: "Dasar", half: true, max: 100 },
      { key: "tanggal_didapatkan", label: "Tahun", type: "text", group: "Dasar", half: true, max: 4, placeholder: "2026" },
      { key: "link", label: "Tautan kredensial", type: "url", group: "Dasar", help: "Kosongkan bila tidak ada." },
      { key: "gambar", label: "Gambar sertifikat", type: "image", group: "Media", folder: "sertifikat" },
      PUB, ORDER,
    ],
    check: (v): Record<string, string> => (str(v.tanggal_didapatkan).trim() && !/^\d{4}$/.test(str(v.tanggal_didapatkan).trim()) ? { tanggal_didapatkan: "Isi tahun 4 digit, mis. 2026." } : {}),
  },
  experience: {
    key: "experience", label: "Pengalaman & Pendidikan", singular: "riwayat", section: "pengalaman",
    titleKey: "company", subtitleKey: "role", imageKey: "logo", hasOrder: true,
    meta: (r) => str(r.period),
    defaults: { published: true, kind: "experience", current: false, skills: [] },
    prepare: (v) => {
      const current = v.current === true;
      const start = str(v.start).trim();
      const end = current ? "" : str(v.end).trim();
      return { ...v, end, period: [start, current ? "Sekarang" : end].filter(Boolean).join(" - ") };
    },
    fields: [
      { key: "company", label: "Perusahaan / sekolah", type: "text", group: "Dasar", required: true, max: 120 },
      { key: "role", label: "Jabatan / jurusan", type: "text", group: "Dasar", required: true, max: 140 },
      { key: "kind", label: "Jenis", type: "select", group: "Dasar", options: [{ value: "experience", label: "Pengalaman kerja" }, { value: "education", label: "Pendidikan" }] },
      { key: "start", label: "Mulai", type: "text", group: "Periode", half: true, required: true, max: 30, placeholder: "Januari 2025" },
      { key: "end", label: "Selesai", type: "text", group: "Periode", half: true, max: 30, placeholder: "Juni 2025", help: "Abaikan bila masih berjalan." },
      { key: "current", label: "Masih berjalan (Sekarang)", type: "switch", group: "Periode" },
      { key: "description", label: "Deskripsi", type: "textarea", group: "Isi", max: 600, rows: 4 },
      { key: "logo", label: "Logo", type: "image", group: "Media", folder: "pengalaman" },
      { key: "skills", label: "Skill terkait", type: "tags", group: "Isi" },
      PUB, ORDER,
    ],
  },
  skills: {
    key: "skills", label: "Keahlian", singular: "skill", section: "keahlian",
    titleKey: "name", subtitleKey: "category", categoryKey: "category", hasOrder: true,
    defaults: { published: true, category: "Frontend" },
    fields: [
      { key: "name", label: "Nama skill", type: "text", group: "Dasar", required: true, max: 60, half: true },
      {
        key: "category", label: "Kategori", type: "select", group: "Dasar", half: true, required: true,
        options: ["Frontend", "Backend", "Data", "Enterprise & QA", "Tools & Deploy"].map((c) => ({ value: c, label: c })),
      },
      PUB, ORDER,
    ],
  },
};

export const COLLECTION_LIST = Object.values(COLLECTIONS);
export const isCollectionKey = (k: string): k is CollectionKey => k in COLLECTIONS;

/** Nilai untuk subtitle/kolom khusus (mis. tag pertama galeri). */
export function readKey(row: Record<string, unknown>, key: string): string {
  if (key === "tag0") return Array.isArray(row.tags) ? str(row.tags[0]) : "";
  return str(row[key]);
}

/** Tanggal untuk pengurutan tulisan. */
export const dateOf = (row: Record<string, unknown>, key: string) => parseIdDate(str(row[key]));
