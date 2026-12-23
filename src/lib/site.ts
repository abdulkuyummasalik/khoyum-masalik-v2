export const SITE = {
  name: "Khoyum Masalik",
  jobTitle: "Software Engineer",
  url: "https://www.abdulkuyummasalik.my.id",
  locale: "id_ID",
  description:
    "Portofolio Khoyum Masalik, Software Engineer: aplikasi web, sistem kustom, dan konsultasi IBM Maximo.",
  email: "abdulkuyummasalik@gmail.com",
  sameAs: ["https://github.com/abdulkuyummasalik", "https://www.linkedin.com/in/khoyummasalik"],
  timezone: "Asia/Jakarta",
  knowsAbout: ["IBM Maximo", "Pengembangan web", "React", "Next.js", "Go", "Laravel", "PostgreSQL", "Migrasi sistem"],
} as const;

export const ACCENTS = {
  signal: "#ff5a1f",
  volt: "#d4ff3f",
  violet: "#8b6cff",
  mint: "#2fe0c0",
} as const;
export type AccentKey = keyof typeof ACCENTS;

/** Konstanta konten (fallback bila CMS `settings/landing` kosong). */
export const HERO_DEFAULTS = {
  firstName: "Khoyum",
  lastName: "Masalik",
  role: "Software Engineer",
  description:
    "Saya membangun aplikasi web yang andal dan terukur, serta mendampingi migrasi sistem enterprise seperti IBM Maximo.",
  emphasis: "IBM Maximo",
  location: "Bogor, Indonesia",
  status: "Application Developer · IBM Maximo — PT Anagile Kharisma Utama",
  cta: { label: "Lihat proyek", href: "/#karya" },
  portrait: "/km.webp",
  marquee: ["Software Engineer", "IBM Maximo", "Go", "React", "Laravel", "PostgreSQL"],
} as const;

/** 4 link navbar (bernomor) dan 8 item menu layar penuh. Id = id section di beranda. */
export const NAV_LINKS = [
  { id: "tentang", label: "Tentang" },
  { id: "karya", label: "Karya" },
  { id: "pengalaman", label: "Pengalaman" },
  { id: "kontak", label: "Kontak" },
] as const;

export const MENU_ITEMS = [
  { id: "tentang", label: "Tentang" },
  { id: "keahlian", label: "Keahlian" },
  { id: "karya", label: "Karya" },
  { id: "pengalaman", label: "Pengalaman" },
  { id: "layanan", label: "Layanan" },
  { id: "galeri", label: "Galeri" },
  { id: "tulisan", label: "Tulisan" },
  { id: "kontak", label: "Kontak" },
] as const;

/** Fallback konten Tentang/Keahlian bila CMS kosong atau gagal dibaca. */
export const ABOUT_DEFAULTS = {
  statement: [
    { text: "Saya membangun web andal dan mendampingi" },
    { text: "migrasi", kind: "mark" as const },
    { text: "sistem enterprise." },
  ],
  story: [
    "Lulusan SMK Wikrama Bogor jurusan PPLG yang terbiasa membangun aplikasi web dari backend hingga antarmuka.",
    "Kini saya juga mendampingi klien migrasi IBM Maximo dari versi 7 ke 9: UAT, SIT, dan pelatihan pengguna.",
  ],
  stats: [
    { value: 8, suffix: "+", label: "Proyek dikerjakan" },
    { text: "V7–V9", label: "Migrasi IBM Maximo" },
    { value: 2026, label: "Berkarier di enterprise sejak" },
  ],
} as const;

export const SKILLS_DEFAULTS = {
  marqueeA: ["React", "Go", "Laravel", "PostgreSQL", "IBM Maximo", "Next.js"],
  marqueeB: ["frontend", "backend", "data", "enterprise", "migrasi", "QA"],
  enterprise: [
    "IBM Maximo Application Suite 9",
    "Maximo Manage",
    "Migrasi Maximo v7 → v9",
    "UAT",
    "SIT",
    "Pelatihan pengguna",
  ],
} as const;

/**
 * Layanan. CMS (`services`) saat ini berisi 4 layanan lama tanpa layanan IBM Maximo, jadi daftar ini
 * dipakai sebagai sumber utama. CMS hanya dipakai bila memuat entri bertajuk "Maximo".
 */
export const SERVICES = [
  {
    title: "Website Development",
    desc: "Website perusahaan, landing page, dan portofolio yang cepat, rapi, dan mudah ditemukan di mesin pencari.",
    tags: ["Next.js", "SEO", "Responsif"],
  },
  {
    title: "Sistem & Aplikasi Web",
    desc: "Sistem informasi dan aplikasi bisnis custom dari perencanaan hingga rilis: frontend, backend API, dan database.",
    tags: ["Fullstack", "REST API", "PostgreSQL"],
  },
  {
    title: "Konsultasi IBM Maximo",
    desc: "Pendampingan migrasi Maximo v7 ke v9, UAT, SIT, dan pelatihan pengguna agar peralihan berjalan mulus.",
    tags: ["MAS 9", "Migrasi", "UAT & SIT"],
    highlight: true,
  },
  {
    title: "Pemeliharaan",
    desc: "Perbaikan bug, penambahan fitur, optimasi performa, dan deployment agar aplikasi tetap sehat.",
    tags: ["Bug fixing", "Optimasi", "Deployment"],
  },
] as { title: string; desc: string; tags: string[]; highlight?: boolean }[];
