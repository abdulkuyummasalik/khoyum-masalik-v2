
# PROMPT CLAUDE CODE: Portfolio V2 "Editorial Ink & Signal" (Next.js)

Salin semua isi file ini ke Claude Code, dijalankan di root repo portfolio. Jalankan per FASE (instruksi di bagian paling bawah). Jangan minta Claude Code mengerjakan semua fase sekaligus.

---

## 0. PERAN & ATURAN KERAS

Kamu adalah senior frontend engineer + creative developer. Tugasmu: membangun ulang portfolio pribadi Khoyum Masalik menjadi **Portfolio V2** dengan Next.js, mengikuti spesifikasi desain di bawah dengan presisi tinggi.

Aturan keras (jangan dilanggar):

1. Baca dulu `docs/PROJECT_OVERVIEW.md` dan struktur repo saat ini. Pahami data model Firestore, admin CMS `/admin`, Cloudinary, Formspree, reCAPTCHA, dan `src/datas/*.js`.
2. JANGAN membaca, mengubah, atau mencetak isi `.env*`. Hanya pakai nama variabel yang sudah ada di kode.
3. JANGAN menjalankan Seed / Reset / "Seed Semua Data" ke Firestore produksi. Tidak boleh menulis ke Firestore dari skrip apa pun.
4. JANGAN `git commit`, `git push`, atau deploy. Kerjakan di branch baru `v2-nextjs` (buat bila belum ada), biarkan perubahan uncommitted, kecuali aku minta.
5. Dashboard admin (`/admin/*`) TIDAK diubah desainnya sekarang. Pertahankan fungsinya persis seperti sekarang (pindahkan saja ke Next.js dengan perilaku sama).
6. Data tetap dari Firestore (CMS lewat admin). Jangan hardcode konten yang sudah ada di CMS. Konten placeholder di desain (email, telepon, sertifikat, klien) harus ditarik dari data/CMS atau diberi fallback yang jelas, bukan ditulis permanen.
7. Jalankan `lint` dan `build` hanya di akhir tiap fase. Perbaiki semua error sebelum melapor.
8. Kalau ada keputusan yang bisa dibalik dengan mudah, putuskan sendiri dan catat di laporan. Tanya hanya untuk hal yang tidak bisa dibalik.

---

## 1. TECH STACK TARGET

- **Next.js (App Router, versi stabil terbaru), TypeScript strict**
- Tailwind CSS v4 (token desain lewat `@theme` di CSS)
- **Motion** (`motion/react`, dulu framer-motion) untuk transisi komponen & reveal
- **GSAP + ScrollTrigger** hanya untuk efek scroll berat (parallax nama hero, marquee yang bereaksi ke scroll, pin section)
- **Lenis** untuk smooth scroll (mati otomatis saat `prefers-reduced-motion` dan di layar sentuh)
- Firebase (Firestore, Auth, Analytics) tetap; init di sisi klien hanya untuk admin & analytics. Baca konten publik lewat server component dengan Firebase client SDK atau REST, dengan cache/ISR (`revalidate` 300 detik) agar halaman publik cepat dan SEO bagus.
- Cloudinary tetap; gunakan `next/image` dengan loader Cloudinary.
- Formspree + reCAPTCHA tetap untuk form kontak.
- Hosting Vercel. Ganti `api/og-meta.js` dengan `generateMetadata` + `opengraph-image` bawaan Next. Ganti `scripts/generate-sitemap.js` dengan `app/sitemap.ts` dan `app/robots.ts`.
- Font via `next/font/google`: **Anton** (display), **Instrument Serif** (italic, aksen), **Plus Jakarta Sans** (body, 400/600/800), **JetBrains Mono** (label, 500). Subset `latin`, `display: swap`.

Struktur rute (App Router):

```
/                      beranda (semua section)
/projects              daftar proyek
/projects/[slug]       studi kasus
/gallery               galeri
/gallery/[slug]        detail galeri
/blog                  daftar tulisan
/blog/[slug]           detail artikel
/login                 login admin
/admin/**              dashboard lama (dipindah apa adanya, client-only, noindex)
app/not-found.tsx      404
```

---

## 2. SISTEM DESAIN (WAJIB PERSIS)

### 2.1 Token warna (taruh di `@theme`)

| Token      | Hex     | Pemakaian                                          |
| ---------- | ------- | -------------------------------------------------- |
| ink        | #0d0d0e | latar gelap                                        |
| ink-2      | #17171a | kartu gelap                                        |
| line       | #2a2a2e | garis di latar gelap                               |
| paper      | #f2eee5 | latar terang                                       |
| paper-2    | #e7e1d3 | kartu terang                                       |
| paper-line | #cdc6b4 | garis di latar terang                              |
| mute       | #9c9a95 | teks sekunder di ink                               |
| paper-mute | #58554d | teks sekunder di paper                             |
| volt       | #d4ff3f | titik status, hanya di ink                         |
| signal     | #ff5a1f | aksen utama, ganti lewat CSS variable `--signal` |

Aturan warna:

- Di latar ink: teks paper; aksen signal boleh jadi teks.
- Di latar paper: signal HANYA sebagai bentuk/blok highlighter dengan teks ink di atasnya (kontras signal di atas paper tidak cukup untuk teks kecil).
- Teks di atas signal selalu ink.
- Target kontras: teks kecil minimal 4.5:1.
- Siapkan 4 pilihan aksen (`#ff5a1f`, `#d4ff3f`, `#8b6cff`, `#2fe0c0`) yang bisa diganti lewat `data-accent` di `<html>`, disimpan di localStorage (fitur "Super layer" di bawah).

### 2.2 Tipografi

- Display (Anton, uppercase): judul section 156px, nama hero 320px (desktop), pernyataan Tentang 108px, angka statistik 132px, judul baris proyek 62px. Gunakan `clamp()` agar fluid: mis. nama hero `clamp(96px, 22vw, 320px)`; di HP ±104px.
- Aksen (Instrument Serif italic): satu kata per judul, ukuran 1.05em dari judul, warna signal (di ink) atau di dalam blok highlighter (di paper).
- Body (Plus Jakarta Sans): 15-19px, line-height 1.55-1.75.
- Label (JetBrains Mono 500): 11-13px, uppercase, letter-spacing 0.1-0.12em.
- Letter-spacing nama hero 0.012em agar huruf K-H dan L-I-K tidak bersentuhan.

### 2.3 Komponen dasar

- **Tombol**: pill, tinggi 48px (52 untuk CTA besar), varian `acc` (latar signal, teks ink), `paper`, `ink`, `ghost-d`, `ghost-l`. Panah `→` di kanan. Target sentuh minimal 44px.
- **Chip**: pill 36px, aktif = latar paper teks ink; biasa = garis 1px.
- **Topbar section**: kotak kecil signal 10px + label mono "(01) Tentang" kiri, meta kanan, garis tipis di bawah.
- **Marquee**: dua grup identik, animasi `translateX(0 → -50%)`, 32-40 detik linear, arah bisa dibalik, berhenti saat reduced-motion.
- **Highlighter**: blok warna di belakang satu kata (inline-block, padding kecil) untuk kata aksen di latar paper.
- **Baris daftar** (Karya, Tulisan): tinggi 88-100px, garis bawah; saat hover: latar signal, teks ink, geser 24px, panah muncul, kartu pratinjau miring 4° mengikuti kursor.
- **Tile galeri**: radius 24px, gradien/gambar, label di kiri bawah; hover memunculkan lingkaran signal "LIHAT" 96px yang mengikuti kursor.

### 2.4 Layout

- Lebar desain 1440px, padding samping 56px, grid 4 kolom gap 28-32px.
- Section bergantian: Hero (ink) → Tentang (paper) → Keahlian (signal) → Karya (ink) → Pengalaman (paper) → Layanan (ink) → Sertifikat & CV (paper) → Galeri (ink) → Testimoni (paper) → Tulisan (ink) → Kontak/footer (signal).
- Responsif: desktop ≥1024 sesuai desain; tablet 768-1023 grid 2 kolom; HP <768 satu kolom, judul pakai clamp, navbar jadi pill dengan tombol Menu, parallax dimatikan, marquee tetap jalan.

---

## 3. SPESIFIKASI PER BAGIAN (BERANDA)

1. **Navbar melayang**: pill lebar 960px di tengah (left 240, top 16), latar `rgba(23,23,26,.72)` + blur 14px, border putih 12%. Isi: logo bulat "KM" (signal) + "Khoyum", link Tentang/Karya/Pengalaman/Kontak bernomor (01-04) dengan item aktif berlatar paper, jam "12:28 WIB" (waktu Asia/Jakarta, live, titik volt), tombol "Ayo ngobrol" (signal), tombol menu bulat. Progress bar scroll tipis di dasar pill (warna signal). Sembunyi saat scroll turun, muncul saat scroll naik. Link aktif mengikuti section yang terlihat (IntersectionObserver).
2. **Menu layar penuh**: 8 item dua kolom (Tentang, Keahlian, Karya, Pengalaman, Layanan, Galeri, Tulisan, Kontak), nomor mono, font Anton 84px, item aktif signal + panah; kolom kanan berisi email, telepon, sosial, jam. Buka dengan panel clip-path dari atas; item muncul bertahap (stagger). Tutup dengan Esc. Fokus terkunci di dalam menu saat terbuka.
3. **Hero**: latar ink + glow radial signal. Nama "KHOYUM" (paper, di belakang kepala) dan "MASALIK" (signal, di depan siluet) berlapis, siluet/foto portrait di tengah (komponen `HeroPortrait`: pakai foto PNG tanpa background dari CMS bila ada, fallback ke SVG siluet). Dua blok teks di pinggang: kiri peran + deskripsi (kata "IBM Maximo" serif italic), kanan lokasi + CTA "Lihat proyek". Marquee signal di dasar. Parallax: KHOYUM bergerak naik lambat, MASALIK lebih cepat, portrait di antaranya.
4. **Tentang**: pernyataan 3 baris 108px (kata "migrasi" serif italic di blok signal), terungkap kata demi kata saat scroll. Di bawahnya 4 kolom: cerita singkat + 3 angka besar (8+ proyek, V7-V9, 2026) dengan count-up saat masuk viewport.
5. **Keahlian**: latar signal, dua marquee raksasa (Anton 215px lalu Instrument Serif italic 200px, arah berlawanan, kecepatan bereaksi ke arah scroll), empat kolom kategori (Frontend, Backend, Data, Enterprise & QA).
6. **Karya**: judul "PROYEK pilihan"; daftar 6 baris dengan perilaku hover di 2.3; tombol "Lihat semua proyek". Data dari koleksi proyek Firestore (6 featured).
7. **Pengalaman**: baris dengan kotak logo putih 72px (field `logo` dari Firestore), nama perusahaan Anton, peran, periode mono, lencana "Sekarang" untuk yang berjalan. Urutan sesuai data CMS. Tombol "Unduh CV".
8. **Layanan**: 4 panel 320x480, radius 24; panel "Konsultasi IBM Maximo" disorot signal. Hover: panel naik 8px, ikon panah berputar.
9. **Sertifikat & CV**: 4 kartu paper-2 (nomor, tahun, nama, penerbit, tautan kredensial) + bar CV hitam dengan lingkaran signal besar di kanan dan tombol "Unduh PDF" / "Lihat online". Sembunyikan kartu bila data kosong.
10. **Galeri**: grid asimetris 5 tile (satu tile besar kiri, dua susun tengah, dua susun kanan), tile aktif punya ring signal dan lingkaran "LIHAT".
11. **Testimoni**: tanda kutip serif besar signal, kutipan 78px serif italic dengan blok highlighter, foto bulat, nama + instansi, tombol panah, indikator 3 garis. Auto-geser 7 detik, berhenti saat hover/fokus.
12. **Tulisan**: 3 kartu artikel (sampul 424x260, lencana kategori, tanggal/menit baca, judul Anton 38px).
13. **Kontak/footer**: latar signal, "AYO ngobrol." raksasa (Anton + serif italic), lingkaran ink "Hubungi saya ↗" (link WhatsApp), email besar bergaris bawah (klik = salin + toast), tombol WhatsApp/LinkedIn/GitHub/Instagram, "Kembali ke atas". Form kontak Formspree + reCAPTCHA tetap tersedia (pertahankan fungsi yang ada, tampilkan sebagai modal/drawer dari lingkaran "Hubungi saya" atau di bawah email).

## 4. HALAMAN LAIN

- **/projects**: judul "SEMUA proyek", filter chip (Semua, SaaS, Sistem kustom, Website, Undangan), toggle Grid/Daftar, grid 3 kolom kartu (sampul 424x300, kategori mono, judul Anton 34px, tombol panah bulat), "Muat lebih banyak", footer mini signal.
- **/projects/[slug]** (studi kasus): judul raksasa (judul + kata terakhir serif italic), chip kategori, 4 kolom meta (Peran, Tahun, Jenis, Stack), gambar utama 1328x640, blok "Tantangan"/"Solusi" serif 38px, 3 angka hasil, chip stack, 2 gambar galeri, panel "Selanjutnya" penuh lebar berlatar signal.
- **/gallery**: judul "Galeri visual", filter chip, masonry 3 kolom tinggi bervariasi.
- **/gallery/[slug]**: judul besar, gambar utama, 3 kolom Tujuan/Palet (swatch bulat + hex)/Potensi, navigasi Sebelumnya/Berikutnya setengah layar masing-masing.
- **/blog**: judul "Tulisan & catatan", chip kategori, artikel utama (sampul + judul 68px + CTA), daftar baris (tanggal, judul Anton 40px, lencana, menit baca, panah), pagination/muat lebih banyak.
- **/blog/[slug]**: lencana + tanggal, judul 116px, penulis, sampul, daftar isi sticky di kiri (item aktif bergaris signal), isi 760px (lead serif 34px, H2 Anton 48px, pull-quote serif italic 52px dengan garis signal, daftar bernomor, blok kode mono), kolom bagikan kanan, footer mini.
- **404**: "404" Anton raksasa signal, teks serif italic "Halaman ini hilang arah.", dua tombol, marquee paper di dasar.
- **/login**: split screen; kiri "MASUK admin" raksasa dengan glow; kanan panel paper dengan form (label mono, input 56px radius 14, tombol ink). Auth Firebase yang ada dipertahankan.

---

## 5. SUPER LAYER (UPGRADE LEBIH EKSTRA; implementasikan setelah fase dasar stabil)

1. **Preloader** 1,2 detik: angka 000→100 (Anton) di latar ink, lalu dua panel membuka seperti tirai; hanya tampil sekali per sesi (sessionStorage). Lewati bila reduced-motion.
2. **Kursor kustom** (desktop pointer fine saja): titik kecil + cincin yang mengikuti dengan lag; membesar dan berlabel "LIHAT"/"BUKA"/"SALIN" di atas elemen terkait; mode `mix-blend-difference` di atas teks raksasa.
3. **Transisi halaman**: panel signal menyapu layar (View Transitions API bila ada, fallback Motion), judul halaman baru masuk dengan reveal per-baris.
4. **Split-text reveal**: setiap judul section terungkap per huruf/kata dengan mask (translateY 100%→0) saat masuk viewport; satu kali.
5. **Tombol magnetik**: CTA utama tertarik ±8px ke arah kursor.
6. **Command palette** (Cmd/Ctrl+K): lompat ke section/halaman, salin email, ganti aksen warna, buka WhatsApp. Kecil, aksesibel (combobox ARIA).
7. **Pemilih aksen** (4 warna di 2.1) di footer/menu, tersimpan di localStorage, tanpa flash saat load (set `data-accent` lewat script inline kecil di `<head>`).
8. **Scroll velocity marquee**: kecepatan marquee bertambah saat scroll cepat dan membalik saat scroll ke atas.
9. **Hover pratinjau proyek**: kartu pratinjau miring mengikuti kursor di daftar Karya, memuat gambar sampul proyek (lazy).
10. **Easter egg**: mengetik "km" di keyboard memicu confetti kecil warna aksen (opsional, ringan, mati di reduced-motion).
11. **Status "terbuka untuk proyek"** di hero dengan titik volt berdenyut (nilai dari CMS, bukan hardcode).
12. **Skip link** "Lewati ke konten", fokus keyboard terlihat jelas (outline 3px signal, offset 3px).

Semua animasi hanya memakai `transform` dan `opacity`. Hormati `prefers-reduced-motion`: matikan parallax, preloader, kursor kustom, confetti, dan Lenis; marquee berhenti.

---

## 6. SEO, AKSESIBILITAS, PERFORMA

- `generateMetadata` per halaman (title, description, canonical, OG, Twitter), JSON-LD Person (jobTitle "Software Engineer", `sameAs` GitHub/LinkedIn yang konsisten) dan BlogPosting/CreativeWork di detail. `lang="id"`.
- Satu `<h1>` per halaman; hero memakai `aria-label="Khoyum Masalik"` dengan lapisan teks `aria-hidden`.
- Semua ikon-saja punya `aria-label`; area klik ≥44px; kontras teks sesuai 2.1.
- Anggaran performa: LCP < 2,5 s, CLS < 0,05, JS awal halaman beranda sekecil mungkin. Muat section bawah-lipatan dengan `dynamic()`/lazy, `next/image` dengan `sizes` benar dan `priority` hanya untuk portrait hero, hanya 4 font, tidak ada library yang tidak dipakai.
- Efek berat (GSAP, Lenis, kursor, preloader) hanya dimuat di klien setelah hidrasi dan tidak di `/admin`.

---

## 7. ALUR KERJA PER FASE (kerjakan satu per satu, berhenti di akhir tiap fase dan lapor)

**FASE 1: Fondasi**: branch `v2-nextjs`, inisialisasi Next.js + TS + Tailwind v4 di repo (pertahankan history; pindahkan kode lama ke `legacy/` bila perlu, jangan hapus), token desain, font, layout root, util Firebase (server + klien), komponen dasar (Button, Chip, Topbar, Marquee, Highlighter), `not-found`, sitemap/robots. Laporkan struktur folder.
**FASE 2: Navbar + Menu + Hero + Marquee** dengan parallax dan jam live.
**FASE 3: Tentang, Keahlian, Karya, Pengalaman** (data Firestore + logo).
**FASE 4: Layanan, Sertifikat & CV, Galeri, Testimoni, Tulisan, Kontak/footer + form**.
**FASE 5: Halaman /projects, /projects/[slug], /gallery, /gallery/[slug], /blog, /blog/[slug], /login, 404**.
**FASE 6: Pindahkan `/admin/*` apa adanya** (client-only, noindex) dan pastikan Seed/Reset tetap memakai konfirmasi ketik yang sudah ada.
**FASE 7: Super layer** (bagian 5), lalu audit SEO/aksesibilitas/performa, `lint` + `build`.

Format laporan tiap fase (singkat): file yang dibuat/diubah, keputusan yang kamu ambil, hal yang perlu kulakukan manual (mis. variabel env di Vercel, isi data CMS), dan hasil `lint`/`build`. Jangan commit/push.

Mulai sekarang dengan FASE 1.
