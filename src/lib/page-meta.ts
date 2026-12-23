// Judul dan deskripsi halaman daftar (statis). Dipisah agar panjangnya bisa diuji (title ≤ 60 dengan sufiks, deskripsi 120-160).
export const PAGE_META = {
  projects: {
    title: "Semua Proyek",
    description: "Proyek software karya Abdul Kuyum Masalik (Khoyum Masalik): aplikasi web fullstack, backend Go dan Laravel, lengkap dengan peran dan teknologinya.",
    path: "/projects",
  },
  blog: {
    title: "Tulisan & Catatan Teknis",
    description: "Catatan teknis Abdul Kuyum Masalik tentang migrasi IBM Maximo 7 ke 9, UAT dan SIT, backend Go dan Laravel, serta pengembangan aplikasi web dari Bogor.",
    path: "/blog",
  },
  gallery: {
    title: "Galeri Visual",
    description: "Galeri visual Abdul Kuyum Masalik: diagram arsitektur sistem, alur aplikasi, dan identitas visual yang dipakai pada proyek software dan portofolio ini.",
    path: "/gallery",
  },
} as const;
