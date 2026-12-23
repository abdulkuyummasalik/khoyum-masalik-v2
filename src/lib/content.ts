import "server-only";
import { cache } from "react";
import { publishedOnly as publishedOnlyRows, sortByOrder, visibleRows } from "@/lib/collections";
import { getCollection, getDocument } from "@/lib/firestore-server";
import type { SectionsDoc } from "@/lib/sections";
import { parseIdDate } from "@/lib/id-date";
import { groupSkills, type Skills } from "@/lib/skills";

export type Landing = {
  hero?: { name?: string; handle?: string; title?: string; status?: string; headline?: string; avatarUrl?: string; email?: string };
  contact?: { email?: string; formspreeId?: string };
  cta?: { whatsappUrl?: string; emailUrl?: string };
  resume?: { googleDriveId?: string; cvUrl?: string };
  /** Opsional (belum ada di CMS): { linkedin, github, instagram } berupa URL penuh. */
  social?: { linkedin?: string; github?: string; instagram?: string };
  /** SEO bawaan situs (opsional). */
  seo?: { title?: string; description?: string; ogImage?: string };
  /** Analytics: aktif kecuali enabled === false. */
  analytics?: { enabled?: boolean };
};

/** `settings/landing` dari CMS; di-dedupe per request dan di-cache ISR. */
export const getLanding = cache(async (): Promise<Landing> => (await getDocument<Landing>("settings/landing")) ?? {});

/** Nomor WhatsApp dari URL wa.me di CMS → "+62…". */
export function phoneFromWhatsapp(url?: string): string | null {
  const m = url?.match(/wa\.me\/(\d{8,15})/);
  if (!m) return null;
  const d = m[1];
  if (d.startsWith("62") && d.length >= 11) return `+62 ${d.slice(2, 5)}-${d.slice(5, 9)}-${d.slice(9)}`;
  return `+${d}`;
}

/** URL CV dari CMS (Google Drive ID atau URL langsung). null bila kosong. */
export function cvUrl(landing: Landing): string | null {
  const direct = landing.resume?.cvUrl?.trim();
  if (direct && /^https?:\/\//.test(direct)) return direct;
  const id = landing.resume?.googleDriveId?.trim();
  return id ? `https://drive.google.com/file/d/${id}/view` : null;
}

/** `settings/sections`: urutan, status aktif, label menu, dan halaman daftar. Kosong = semua aktif. */
export const getSections = cache(async (): Promise<SectionsDoc> => (await getDocument<SectionsDoc>("settings/sections")) ?? {});

// ── About ────────────────────────────────────────────────────────────────
export type About = {
  profile?: { p1?: string; p2?: string };
  stats?: { n?: number; l?: string }[];
};
export const getAbout = cache(async (): Promise<About> => (await getDocument<About>("about/data")) ?? {});

// ── Skills ───────────────────────────────────────────────────────────────
export type { SkillGroup, Skills } from "@/lib/skills";
export const getSkills = cache(async (): Promise<Skills> => groupSkills(await getCollection<Record<string, unknown>>("skills")));

// ── Projects ─────────────────────────────────────────────────────────────
export type Project = {
  id: string;
  title?: string;
  slug?: string;
  category?: string;
  tags?: string[];
  image?: string;
  description?: string;
  createdAt?: number | string;
  orderId?: number;
  order?: number;
  published?: boolean;
  featured?: boolean;
  year?: number | string;
  gallery?: string[];
  liveUrl?: string;
  repoUrl?: string;
  overview?: string[];
  techDesc?: string;
  roles?: string[];
  /** Opsional (diisi lewat admin): ditampilkan hanya bila terisi. */
  role?: string;
  challenge?: string;
  solution?: string;
  results?: { n?: string; l?: string }[];
};

/** Urutan CMS: `order` menaik; entri tanpa order mengikuti perilaku lama (createdAt terbaru dulu). */
export const sortByCms = sortByOrder;

export const getProjects = cache(async (): Promise<Project[]> =>
  visibleRows(await getCollection<Omit<Project, "id">>("projects")).filter((p) => p.slug && p.title),
);

// ── Experience ───────────────────────────────────────────────────────────
export type Experience = {
  id: string;
  company?: string;
  role?: string;
  period?: string;
  logo?: string;
  skills?: string[];
  description?: string;
  start?: string;
  end?: string;
  current?: boolean;
  kind?: string;
  orderId?: number;
  order?: number;
  published?: boolean;
  createdAt?: number | string;
};
/** Periode tampil: `period` bila ada, jika tidak dirangkai dari start/end/current. */
export const periodOf = (e: Pick<Experience, "period" | "start" | "end" | "current">): string =>
  e.period?.trim() || [e.start?.trim(), e.current ? "Sekarang" : e.end?.trim()].filter(Boolean).join(" - ");
export const getExperience = cache(async (): Promise<Experience[]> =>
  visibleRows(await getCollection<Omit<Experience, "id">>("experience"))
    .filter((e) => e.company)
    .map((e) => ({ ...e, period: periodOf(e) })),
);

// ── Services / Certificates / Gallery ────────────────────────────────────
export type ServiceRow = {
  id: string; title?: string; desc?: string; chips?: string[]; number?: string;
  link?: string; highlighted?: boolean; order?: number; published?: boolean;
};
export const getServices = cache(async (): Promise<ServiceRow[]> =>
  visibleRows(await getCollection<Omit<ServiceRow, "id">>("services")).filter((s) => s.title),
);

export type Certificate = {
  id: string;
  nama?: string;
  kategori?: string;
  gambar?: string;
  tanggal_didapatkan?: string;
  link?: string;
  order?: number;
  published?: boolean;
};
export const getCertificates = cache(async (): Promise<Certificate[]> => {
  const rows = visibleRows(await getCollection<Omit<Certificate, "id">>("certificates")).filter((c) => c.nama);
  // Tanpa order sama sekali: terbaru dulu (perilaku lama); dengan order: ikuti order.
  return rows.some((c) => typeof c.order === "number")
    ? rows
    : [...rows].sort((a, b) => (Date.parse(b.tanggal_didapatkan ?? "") || 0) - (Date.parse(a.tanggal_didapatkan ?? "") || 0));
});

export type GalleryItem = {
  id: string;
  slug?: string;
  alt?: string;
  src?: string;
  tags?: string[];
  desc?: string;
  tujuan?: string;
  palet?: string;
  potensi?: string;
  orderId?: number;
  order?: number;
  published?: boolean;
  createdAt?: number | string;
};
/** Entri tanpa gambar tetap tampil (gambar jatuh ke fallback); wajib punya slug dan judul. */
export const getGallery = cache(async (): Promise<GalleryItem[]> =>
  visibleRows(await getCollection<Omit<GalleryItem, "id">>("gallery")).filter((g) => g.slug && g.alt),
);

/** Tautan unduh langsung PDF (Google Drive) bila ID tersedia; jika tidak, URL CV biasa. */
export function cvDownloadUrl(landing: Landing): string | null {
  const id = landing.resume?.googleDriveId?.trim();
  if (id && !/^https?:\/\//.test(landing.resume?.cvUrl ?? "")) return `https://drive.google.com/uc?export=download&id=${id}`;
  return cvUrl(landing);
}

// ── Testimonials / Blog ──────────────────────────────────────────────────
export type Testimonial = {
  id: string; name?: string; role?: string; quote?: string; avatar?: string; rating?: number;
  highlight?: string; order?: number; published?: boolean;
};
export const getTestimonials = cache(async (): Promise<Testimonial[]> =>
  visibleRows(await getCollection<Omit<Testimonial, "id">>("testimonials")).filter((t) => t.quote && t.name),
);

export type Post = {
  id: string;
  slug?: string;
  title?: string;
  excerpt?: string;
  image?: string;
  tags?: string[];
  date?: string;
  readTime?: string;
  content?: string[] | string;
  author?: string;
  category?: string;
  published?: boolean;
};
export { parseIdDate } from "@/lib/id-date";
export const getPosts = cache(async (): Promise<Post[]> =>
  publishedOnlyRows(await getCollection<Omit<Post, "id">>("blog"))
    .filter((p) => p.slug && p.title)
    .sort((a, b) => parseIdDate(b.date) - parseIdDate(a.date)),
);
