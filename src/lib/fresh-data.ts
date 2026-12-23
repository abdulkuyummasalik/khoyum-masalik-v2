// Pembangun data "mulai dari nol" untuk halaman Data di admin. Murni: hanya mengubah data bawaan proyek
// (src/admin/datas) menjadi dokumen Firestore dengan ID deterministik, tanpa menyentuh jaringan/Firestore.
// Semua entri published=true; settings/sections berisi SEMUA section aktif sesuai urutan default.
import { aboutData } from "@/admin/datas/about";
import { posts } from "@/admin/datas/blog";
import { timelineData } from "@/admin/datas/experienceEducation";
import { galleryProjects } from "@/admin/datas/gallery";
import { landingData } from "@/admin/datas/landing";
import { featuredProjects } from "@/admin/datas/projects";
import { servicesData } from "@/admin/datas/services";
import { skillsData } from "@/admin/datas/skills";
import { testimonials } from "@/admin/datas/testimonials";
import { slugify } from "@/lib/collections";
import { SECTION_DEFS, toSectionsDoc } from "@/lib/sections";
import { SITE } from "@/lib/site";

export const DATA_COLLECTIONS = [
  "projects", "gallery", "blog", "testimonials", "services", "certificates", "experience", "skills", "about", "settings",
] as const;
export type DataCollection = (typeof DATA_COLLECTIONS)[number];

export type FreshDoc = { id: string; data: Record<string, unknown> };
export type FreshData = Record<DataCollection, FreshDoc[]>;

/** URL gambar bawaan yang sudah terbukti 404 (dicek 2026-12): dikosongkan agar fallback tampil. */
export const DEAD_IMAGE_URLS: readonly string[] = [
  "https://images.unsplash.com/photo-1531297461734-290552feb79f?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1520092352210-985948d4a87e?q=80&w=1200&auto=format&fit=crop",
];

/** "#" dan URL mati → "". */
const clean = (v: unknown): string => {
  const s = typeof v === "string" ? v.trim() : "";
  return s === "#" || DEAD_IMAGE_URLS.includes(s) ? "" : s;
};
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => clean(x)).filter(Boolean) : []);
const pad = (n: number) => String(n).padStart(2, "0");

/** Awal karier profesional (kerja pertama): Januari 2025. */
const CAREER_START = { year: 2025, month: 0 };
export const yearsSince = (s: { year: number; month: number }, now = new Date()): number =>
  Math.max(1, Math.round(((now.getFullYear() - s.year) * 12 + now.getMonth() - s.month) / 12));

/** "Januari 2025 - Sekarang" → { start, end, current }. */
export function parsePeriod(period: string): { start: string; end: string; current: boolean } {
  const [a, b = ""] = period.split(/\s+[-–]\s+/);
  const current = /sekarang|present|now/i.test(b);
  return { start: a.trim(), end: current ? "" : b.trim(), current };
}

/** Kategori skill untuk koleksi `skills` dari judul grup lama. */
const CATEGORY: Record<string, string> = {
  Frontend: "Frontend",
  Backend: "Backend",
  Database: "Data",
  "Tools & Version Control": "Tools & Deploy",
  "Deployment & Cloud": "Tools & Deploy",
  "AI Tools & Productivity": "Tools & Deploy",
};

export function buildFreshData(): FreshData {
  const out = Object.fromEntries(DATA_COLLECTIONS.map((c) => [c, [] as FreshDoc[]])) as FreshData;

  out.projects = featuredProjects.map((p, i) => ({
    id: p.slug,
    data: {
      title: p.title, slug: p.slug, category: p.category ?? "", description: p.description ?? "",
      overview: p.overview ?? [], techDesc: p.techDesc ?? "", roles: p.roles ?? [], tags: p.tags ?? [],
      image: clean(p.image), gallery: list(p.gallery), liveUrl: clean(p.liveUrl), repoUrl: clean(p.repoUrl),
      year: "", role: "", challenge: "", solution: "", results: [],
      featured: i < 6, published: true, order: i + 1,
    },
  }));

  out.gallery = galleryProjects.map((g, i) => ({
    id: g.slug,
    data: {
      slug: g.slug, alt: g.alt, src: clean(g.src), tags: g.tags ?? [], desc: g.desc ?? "", tujuan: g.tujuan ?? "",
      palet: g.palet ?? "", potensi: g.potensi ?? "", published: true, order: i + 1,
    },
  }));

  out.blog = posts.map((p, i) => ({
    id: p.slug,
    data: {
      slug: p.slug, title: p.title, excerpt: p.excerpt ?? "", image: clean(p.image), tags: p.tags ?? [],
      category: p.tags?.[0] ?? "", date: p.date ?? "", readTime: p.readTime ?? "", author: "Khoyum Masalik",
      content: (p.content ?? []).join("\n\n"), published: true, order: i + 1,
    },
  }));

  out.testimonials = testimonials.map((t, i) => ({
    id: `testi-${pad(i + 1)}`,
    data: { name: t.name, role: t.role, quote: t.quote, avatar: clean(t.avatar), highlight: "", published: true, order: i + 1 },
  }));

  out.services = servicesData.map((s, i) => ({
    id: `layanan-${pad(i + 1)}-${slugify(s.title)}`.slice(0, 60),
    data: {
      title: s.title, desc: s.desc, chips: s.chips ?? [], link: "#kontak", highlighted: s.highlighted === true,
      number: pad(i + 1), published: true, order: i + 1,
    },
  }));

  out.experience = timelineData.map((e, i) => ({
    id: `${pad(i + 1)}-${slugify(e.company).slice(0, 40)}`,
    data: {
      company: e.company, role: e.role, kind: e.type === "education" ? "education" : "experience",
      ...parsePeriod(e.period), period: e.period, description: e.description ?? "", logo: clean(e.logo),
      skills: e.skills ?? [], published: true, order: i + 1,
    },
  }));

  // Skills: satu dokumen per skill, urutan mengikuti grup lama.
  const seen = new Set<string>();
  let n = 0;
  for (const g of skillsData.skillGroups) {
    for (const name of g.items) {
      const id = `skill-${slugify(name)}`;
      if (seen.has(id)) continue;
      seen.add(id);
      out.skills.push({ id, data: { name, category: CATEGORY[g.title] ?? "Tools & Deploy", published: true, order: ++n } });
    }
  }

  out.about = [
    {
      id: "data",
      data: {
        profile: { p1: aboutData.profile.p1, p2: aboutData.profile.p2 },
        // Angka dihitung dari data yang di-seed supaya selalu cocok dengan isi situs.
        stats: aboutData.stats.slice(0, 3).map((s, i) => ({ n: [out.projects.length, out.skills.length, yearsSince(CAREER_START)][i], l: s.l })),
      },
    },
  ];

  const h = landingData.hero;
  out.settings = [
    {
      id: "landing",
      data: {
        hero: {
          name: h.name, handle: h.handle, title: h.title, status: h.status, avatarUrl: h.avatarUrl, email: h.email,
          headline: h.headline.replace("Software Engineer", "*Software Engineer*"),
        },
        contact: { email: landingData.contact.email, formspreeId: landingData.contact.formspreeId },
        cta: { whatsappUrl: landingData.cta.whatsappUrl, emailUrl: landingData.cta.emailUrl },
        resume: { googleDriveId: landingData.resume.googleDriveId, cvUrl: "" },
        social: { linkedin: SITE.sameAs[1], github: SITE.sameAs[0], instagram: "" },
        seo: { title: SITE.homeTitle, description: SITE.description, ogImage: "" }, // terisi judul dan deskripsi terbaru; ogImage kosong = gambar OG dinamis per halaman
        analytics: { enabled: true },
      },
    },
    {
      id: "sections",
      data: toSectionsDoc(
        SECTION_DEFS.map((s) => ({ id: s.id, enabled: true, label: s.label })),
        { projects: true, blog: true, gallery: true },
      ) as unknown as Record<string, unknown>,
    },
  ];

  return out;
}

/** Jumlah dokumen yang akan ditulis, per koleksi. */
export function countFresh(data: FreshData = buildFreshData()): Record<DataCollection, number> {
  return Object.fromEntries(DATA_COLLECTIONS.map((c) => [c, data[c].length])) as Record<DataCollection, number>;
}
