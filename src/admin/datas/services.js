// Layanan = area keahlian yang bisa ditawarkan. Satu layanan disorot (highlighted).
export const servicesData = [
  {
    title: "Aplikasi Web Fullstack",
    desc: "Sistem informasi dan aplikasi bisnis dari perancangan hingga rilis: antarmuka React atau Vue, API, dan basis data, dengan arsitektur yang mudah dirawat.",
    chips: ["React/Vue", "REST API", "PostgreSQL"],
  },
  {
    title: "Backend & API",
    desc: "Layanan backend yang andal dengan Go (Echo), Laravel, Node.js, atau FastAPI: desain API, kontrol akses berbasis peran, jejak audit, dan migrasi backend bertahap.",
    chips: ["Go (Echo)", "Laravel", "RBAC"],
  },
  {
    title: "Konsultasi IBM Maximo",
    desc: "Pendampingan migrasi Maximo 7 ke MAS 9: analisis gap, SIT, UAT, dokumentasi test case, dan pelatihan pengguna agar peralihan berjalan mulus.",
    chips: ["MAS 9", "Migrasi", "UAT & SIT"],
    highlighted: true,
  },
  {
    title: "Pengujian, Deployment & Pemeliharaan",
    desc: "Quality assurance, deployment dan konfigurasi server, perbaikan bug, optimasi performa, serta refactoring agar sistem tetap stabil dan mutakhir.",
    chips: ["QA", "Deployment", "Optimasi"],
  },
];
