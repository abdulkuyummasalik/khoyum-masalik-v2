# SEO dan Google Search Console

Domain: `https://www.abdulkuyummasalik.my.id` (versi `www` adalah kanonik).

## Posisi dan kata kunci

Tujuan: dikenal sebagai Software Engineer yang membangun aplikasi web dan mendampingi migrasi IBM Maximo.

| Target | Contoh pencarian | Dipasang di |
| --- | --- | --- |
| Nama | "Khoyum Masalik", "Abdul Kuyum Masalik" | title beranda, JSON-LD `Person` |
| Peran | "Software Engineer Bogor", "Application Developer IBM Maximo" | title, deskripsi, hero |
| Niche | "migrasi Maximo 7 ke 9", "UAT SIT Maximo", "konsultan IBM Maximo" | artikel, layanan, galeri |
| Teknis | "migrasi Laravel ke Go Echo", "RBAC audit trail", "N+1 Laravel eager loading" | artikel blog |

Kata "freelance" tidak dipakai di mana pun (konten, metadata, dokumen).

## Yang sudah ada di kode

- Title dan description per halaman, canonical, Open Graph, Twitter card (`src/lib/seo.ts`).
- JSON-LD: `Person` (termasuk `worksFor`, `alumniOf`), `WebSite`, `BreadcrumbList`, `BlogPosting` (gambar absolut, tanggal, bahasa), `ImageObject`, `CreativeWork`.
- `sitemap.xml` dinamis (hanya konten `published` dan halaman daftar yang aktif), dengan gambar absolut. `robots.txt` menolak `/admin` dan `/login`; deploy preview otomatis `noindex`.
- RSS di `/blog/feed.xml`.
- Gambar sosial 1200x630 (`-og.jpg`) untuk setiap artikel dan galeri. Judul beranda bisa diubah di `/admin/profil`.

## Yang perlu Anda lakukan di Google Search Console

1. **Tambahkan properti.** Pilih "Domain" (verifikasi lewat DNS TXT di penyedia domain `.my.id`). Bila tidak bisa, pakai "Awalan URL" `https://www.abdulkuyummasalik.my.id/` dan verifikasi lewat tag HTML: salin kodenya ke env `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` (sudah didukung `src/app/layout.tsx`), deploy, lalu klik Verifikasi.
2. **Satukan www dan non-www.** Di pengaturan domain hosting, arahkan `abdulkuyummasalik.my.id` ke `www.abdulkuyummasalik.my.id` dengan redirect 301. Jika dua versi dipakai, tambahkan keduanya sebagai properti.
3. **Kirim sitemap.** Menu Sitemap, isi `sitemap.xml`, Kirim. Statusnya harus "Berhasil".
4. **Minta pengindeksan** (Inspeksi URL, lalu "Minta pengindeksan") untuk: beranda, `/projects`, `/blog`, `/gallery`, dan kelima artikel. Lakukan setelah konten baru live.
5. **Periksa data terstruktur.** Uji beranda dan satu artikel di Rich Results Test (search.google.com/test/rich-results). Lalu pantau menu Peningkatan (Breadcrumb dan lainnya).
6. **Bersihkan URL lama.** Menu Pengindeksan, Halaman: lihat "Tidak ditemukan (404)" atau "Dialihkan". URL situs Vite lama yang sudah tidak ada akan hilang sendiri; bila ingin cepat, pakai Penghapusan, Permintaan baru, hanya untuk URL yang memang salah.
7. **Pantau Core Web Vitals** dan Pengalaman Halaman setelah beberapa minggu data terkumpul.
8. **Hubungkan GA4** (Setelan, Asosiasi) agar laporan kueri dan perilaku bisa dilihat bersama.
9. Opsional: daftarkan juga di Bing Webmaster Tools (impor dari Search Console).

## Pemeriksaan rutin (bulanan)

- Laporan Performa: kueri, halaman, CTR. Artikel yang tampil tetapi jarang diklik perlu judul atau deskripsi yang lebih menarik.
- Laporan Pengindeksan: pastikan jumlah halaman terindeks sama dengan jumlah URL di sitemap.
- Tambah satu artikel teknis per bulan dari pekerjaan nyata; ini sumber trafik jangka panjang terbaik.
- Tautan masuk: bagikan portofolio di profil LinkedIn, GitHub (README profil), dan bio media sosial dengan URL kanonik `https://www.abdulkuyummasalik.my.id`.
