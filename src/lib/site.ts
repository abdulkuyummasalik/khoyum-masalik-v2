export const SITE = {
  name: "Khoyum Masalik",
  jobTitle: "Software Engineer",
  /** Judul beranda: nama + peran + spesialisasi (≤ 60 karakter agar tidak terpotong di hasil Google). */
  homeTitle: "Khoyum Masalik — Software Engineer & Konsultan IBM Maximo",
  url: "https://www.abdulkuyummasalik.my.id",
  locale: "id_ID",
  description:
    "Khoyum Masalik, Software Engineer di Bogor: aplikasi web fullstack, backend Go dan Laravel, serta konsultasi migrasi IBM Maximo 7 ke 9.",
  email: "abdulkuyummasalik@gmail.com",
  sameAs: ["https://github.com/abdulkuyummasalik", "https://www.linkedin.com/in/khoyummasalik"],
  timezone: "Asia/Jakarta",
  knowsAbout: ["IBM Maximo", "Migrasi Maximo 7 ke MAS 9", "UAT dan SIT", "Pengembangan web fullstack", "React", "Next.js", "Go (Echo)", "Laravel", "PostgreSQL", "REST API"],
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
  status: "Application Developer · IBM Maximo — PT. Anagile Kharisma Utama",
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
    { value: 5, label: "Proyek unggulan" },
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
    title: "Aplikasi Web Fullstack",
    desc: "Sistem informasi dan aplikasi bisnis dari perancangan hingga rilis: antarmuka React atau Vue, API, dan basis data, dengan arsitektur yang mudah dirawat.",
    tags: ["React/Vue", "REST API", "PostgreSQL"],
  },
  {
    title: "Backend & API",
    desc: "Layanan backend yang andal dengan Go (Echo), Laravel, Node.js, atau FastAPI: desain API, kontrol akses berbasis peran, jejak audit, dan migrasi backend bertahap.",
    tags: ["Go (Echo)", "Laravel", "RBAC"],
  },
  {
    title: "Konsultasi IBM Maximo",
    desc: "Pendampingan migrasi Maximo 7 ke MAS 9: analisis gap, SIT, UAT, dokumentasi test case, dan pelatihan pengguna agar peralihan berjalan mulus.",
    tags: ["MAS 9", "Migrasi", "UAT & SIT"],
    highlight: true,
  },
  {
    title: "Pengujian, Deployment & Pemeliharaan",
    desc: "Quality assurance, deployment dan konfigurasi server, perbaikan bug, optimasi performa, serta refactoring agar sistem tetap stabil dan mutakhir.",
    tags: ["QA", "Deployment", "Optimasi"],
  },
] as { title: string; desc: string; tags: string[]; highlight?: boolean }[];
