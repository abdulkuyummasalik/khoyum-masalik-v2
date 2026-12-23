import "server-only";
import { cache } from "react";
import { getCollection, getDocument } from "@/lib/firestore-server";

export type Landing = {
  hero?: { name?: string; handle?: string; title?: string; status?: string; headline?: string; avatarUrl?: string; email?: string };
  contact?: { email?: string; formspreeId?: string };
  cta?: { whatsappUrl?: string; emailUrl?: string };
  resume?: { googleDriveId?: string; cvUrl?: string };
  /** Opsional (belum ada di CMS): { linkedin, github, instagram } berupa URL penuh. */
  social?: { linkedin?: string; github?: string; instagram?: string };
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

// ── About ────────────────────────────────────────────────────────────────
export type About = {
  profile?: { p1?: string; p2?: string };
  stats?: { n?: number; l?: string }[];
};
export const getAbout = cache(async (): Promise<About> => (await getDocument<About>("about/data")) ?? {});

// ── Skills ───────────────────────────────────────────────────────────────
export type SkillGroup = { title?: string; items?: string[] };
export type Skills = { skills?: { title?: string }[]; skillGroups?: SkillGroup[] };
export const getSkills = cache(async (): Promise<Skills> => (await getDocument<Skills>("skills/data")) ?? {});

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

/** Urutan CMS: `orderId` menaik bila semua ada, jika tidak `createdAt` terbaru dulu. */
export function sortByCms<T extends { orderId?: number; createdAt?: number | string }>(rows: T[]): T[] {
  const time = (v: T["createdAt"]) => (typeof v === "number" ? v : v ? Date.parse(v) || 0 : 0);
  return [...rows].sort((a, b) =>
    typeof a.orderId === "number" && typeof b.orderId === "number"
      ? a.orderId - b.orderId
      : time(b.createdAt) - time(a.createdAt),
  );
}

export const getProjects = cache(async (): Promise<Project[]> =>
  sortByCms(await getCollection<Omit<Project, "id">>("projects")).filter((p) => p.slug && p.title),
);

// ── Experience ───────────────────────────────────────────────────────────
export type Experience = {
  id: string;
  company?: string;
  role?: string;
  period?: string;
  logo?: string;
  skills?: string[];
  orderId?: number;
  createdAt?: number | string;
};
export const getExperience = cache(async (): Promise<Experience[]> =>
  sortByCms(await getCollection<Omit<Experience, "id">>("experience")).filter((e) => e.company),
);

// ── Services / Certificates / Gallery ────────────────────────────────────
export type ServiceRow = { id: string; title?: string; desc?: string; chips?: string[]; number?: string };
export const getServices = cache(async (): Promise<ServiceRow[]> =>
  (await getCollection<Omit<ServiceRow, "id">>("services")).sort((a, b) => (a.number ?? "").localeCompare(b.number ?? "")),
);

export type Certificate = {
  id: string;
  nama?: string;
  kategori?: string;
  gambar?: string;
  tanggal_didapatkan?: string;
};
export const getCertificates = cache(async (): Promise<Certificate[]> =>
  (await getCollection<Omit<Certificate, "id">>("certificates"))
    .filter((c) => c.nama)
    .sort((a, b) => (Date.parse(b.tanggal_didapatkan ?? "") || 0) - (Date.parse(a.tanggal_didapatkan ?? "") || 0)),
);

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
  createdAt?: number | string;
};
export const getGallery = cache(async (): Promise<GalleryItem[]> =>
  sortByCms(await getCollection<Omit<GalleryItem, "id">>("gallery")).filter((g) => g.slug && g.src),
);

/** Tautan unduh langsung PDF (Google Drive) bila ID tersedia; jika tidak, URL CV biasa. */
export function cvDownloadUrl(landing: Landing): string | null {
  const id = landing.resume?.googleDriveId?.trim();
  if (id && !/^https?:\/\//.test(landing.resume?.cvUrl ?? "")) return `https://drive.google.com/uc?export=download&id=${id}`;
  return cvUrl(landing);
}

// ── Testimonials / Blog ──────────────────────────────────────────────────
export type Testimonial = { id: string; name?: string; role?: string; quote?: string; avatar?: string; rating?: number };
export const getTestimonials = cache(async (): Promise<Testimonial[]> =>
  (await getCollection<Omit<Testimonial, 'id'> & { id?: number }>("testimonials"))
    .filter((t) => t.quote && t.name)
    .sort((a, b) => Number(a.id) - Number(b.id)) as unknown as Testimonial[],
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
};
const MONTHS: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, mei: 4, jun: 5, jul: 6, agu: 7, agt: 7, sep: 8, okt: 9, nov: 10, des: 11 };
/** "Des 2025" → timestamp (0 bila tidak terbaca). */
export function parseIdDate(s?: string): number {
  const m = s?.trim().toLowerCase().match(/^(?:(\d{1,2})\s+)?([a-z]{3})[a-z]*\s+(\d{4})$/);
  if (!m) return Date.parse(s ?? "") || 0;
  return new Date(Number(m[3]), MONTHS[m[2]] ?? 0, Number(m[1] ?? 1)).getTime();
}
export const getPosts = cache(async (): Promise<Post[]> =>
  (await getCollection<Omit<Post, "id">>("blog"))
    .filter((p) => p.slug && p.title)
    .sort((a, b) => parseIdDate(b.date) - parseIdDate(a.date)),
);
