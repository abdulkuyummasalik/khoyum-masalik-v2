# Portfolio V2 "Editorial Ink & Signal": Ringkasan Proyek

Portfolio pribadi Khoyum Masalik (Software Engineer, Application Developer IBM Maximo). Target pembaca: HRD dan klien.
Branch kerja: `v2-nextjs`. Versi Vite/React lama ada di `legacy/` (arsip, lihat `docs/LEGACY_OVERVIEW.md`).

## Stack
Next.js 16 (App Router, Turbopack) · React 19 · TypeScript strict · Tailwind v4 (token di `@theme`, `src/app/globals.css`)
· GSAP (parallax hero) · Lenis (smooth scroll) · Firebase (Firestore, Auth, Analytics) · Cloudinary · Formspree + reCAPTCHA · sonner (toast).
Font via `next/font`: Anton, Instrument Serif (italic), Plus Jakarta Sans, JetBrains Mono (admin memakai Plus Jakarta Sans + JetBrains Mono saja). Hosting: Vercel.

## Rute
| Rute | Isi |
|---|---|
| `/` | Hero, Tentang, Keahlian, Karya, Pengalaman, Layanan, Sertifikat & CV, Galeri, Testimoni, Tulisan, Kontak (footer) |
| `/projects`, `/projects/[slug]` | Daftar (filter, grid/daftar) dan studi kasus |
| `/blog`, `/blog/[slug]` | Daftar dan artikel (TOC, bagikan) |
| `/gallery`, `/gallery/[slug]` | Masonry dan detail |
| `/login` | Login admin (Firebase Auth), noindex |
| `/admin` | Dashboard: jumlah konten, checklist kelengkapan, pintasan, perubahan terbaru |
| `/admin/sections` | Section beranda: aktif/mati, urutan, label menu, halaman daftar (`settings/sections`) |
| `/admin/profil` | Profil & Situs: hero, tentang, kontak, CV, SEO bawaan, analytics |
| `/admin/{projects,blog,gallery,testimonials,services,certificates,experience,skills}` | CRUD seragam (satu komponen, dikonfigurasi di `admin/lib/schema.ts`) |
| `/admin/data` | Reset + isi ulang data bawaan; hanya muncul bila `NEXT_PUBLIC_ENABLE_DATA_TOOLS=true` |
| `/api/revalidate` | POST; admin memanggilnya setelah simpan dengan token login Firebase (diverifikasi ke Identity Toolkit). **Fail-closed**: `ADMIN_EMAILS` wajib diisi, bila kosong ditolak. `REVALIDATE_TOKEN` (header `x-revalidate-token`) hanya untuk panggilan manual/webhook |
| `/api/admin/status` | POST (Bearer): dipakai dashboard untuk memeriksa `ADMIN_EMAILS` sudah diatur dan akun termasuk admin |
| `sitemap.xml`, `robots.txt` | Dihasilkan `app/sitemap.ts` dan `app/robots.ts` (dari Firestore) |

## Struktur `src/`
- `app/(site)/`: situs publik. Layout memasang Navbar, Lenis, Preloader, SiteEffects, CommandPalette, Toaster.
- `app/(admin)/admin/`: admin (tanpa Navbar/efek). `app/login/`: login (tanpa efek).
- `components/`: `Hero`, `Navbar`, `FullMenu`, `sections/*` (Tentang…Kontak), `ui/*` (Button, Chip, Topbar, Marquee, VelocityMarquee, Highlighter, SplitHeading, CountUp, SafeImage, JsonLd, Breadcrumb), `AccentPicker`.
- `components/effects/`: Preloader, Cursor, PageTransition, Magnetic, CommandPalette (+Dialog lazy), EasterEgg, AnalyticsInit. Semua efek kecuali Preloader dan CommandPalette dimuat lewat `SiteEffects` setelah idle/interaksi pertama.
- `lib/`: `site.ts` (konstanta dan fallback), `content.ts` (pembaca data, server), `firestore-server.ts` (REST GET + ISR), `firebase-client.ts` (admin/login), `analytics.ts`, `accent.ts`, `confetti.ts`, `seo.ts`, `scroll.ts`, `socials.ts`, `image-loader.ts`.
- `admin/` (TypeScript): `AdminShell` (sidebar/drawer + topbar), `AuthGate`, `ui/` (Button, Switch, Badge, Dialog/Drawer/ConfirmDialog, FormField, TagInput, ImageField), `pages/` (Dashboard, Sections, Profil, ContentPage + ContentForm generik, DataTools), `lib/` (`adapter` = satu-satunya jalur ke Firestore + sinkron, `schema` = definisi 8 koleksi, `form` = bersihkan/validasi, `reset`, `profile`, `upload`). Adapter bisa diganti tiruan untuk pengujian.
- `lib/` murni baru: `sections.ts` (definisi/urutan section, menu, halaman daftar), `collections.ts` (published, order, featured, slug unik), `skills.ts`, `id-date.ts`, `fresh-data.ts` (data bawaan untuk reset), `admin-allow.ts`/`admin-auth.ts`.

## Data (Firestore)
Konten publik dibaca lewat REST (GET) di server dengan ISR 300 dtk dan tag `firestore`; admin menulis lewat SDK klien lalu memanggil `/api/revalidate`.
### Struktur dokumen (setelah Fase 9)
| Dokumen / koleksi | Isi |
|---|---|
| `settings/sections` | `items[{id, enabled, label}]` (urutan array = urutan tampil), `listPages{projects, blog, gallery}` (false = halaman daftar 404 dan keluar sitemap). Dokumen hilang = semua aktif urutan bawaan. Hero dan Kontak terkunci (selalu aktif, posisi tetap) |
| `settings/landing` | `hero{name,title,headline (penanda *kata* = miring),status,avatarUrl,handle,email}`, `contact{email,formspreeId}`, `cta{whatsappUrl,emailUrl}`, `resume{googleDriveId,cvUrl}`, `social{linkedin,github,instagram}`, `seo{title,description,ogImage}`, `analytics{enabled}` |
| `about/data` | `profile{p1,p2}`, `stats[{n,l}]` (3) |
| `projects` | `title, slug, category, description (ringkasan), overview[] (deskripsi), image, gallery[], year, role, roles[], tags[], techDesc, challenge, solution, results[{n,l}] (maks 3), liveUrl, repoUrl, featured, published, order` |
| `blog` | `title, slug, category, date ("14 Feb 2026"), author, image, excerpt, content (string), tags[], readTime, published` |
| `gallery` | `alt (judul), slug, tags[], src, desc, tujuan, palet, potensi, published, order` |
| `testimonials` | `name, role, avatar, quote, highlight, published, order` |
| `services` | `title, desc, chips[], link, highlighted (satu saja), number, published, order` |
| `certificates` | `nama, kategori (penerbit), tanggal_didapatkan (tahun), link, gambar, published, order` |
| `experience` | `company, role, kind, start, end, current, period (dihitung), description, logo, skills[], published, order` |
| `skills` | satu dokumen per skill: `name, category (Frontend/Backend/Data/Enterprise & QA/Tools & Deploy), published, order` |
Aturan baca situs: hanya `published !== false`, diurutkan `order` (tanpa order: perilaku lama); Karya memakai `featured` (tak ada yang featured = 6 pertama); blog diurutkan tanggal. Semua aman untuk koleksi kosong/field hilang; section tanpa data otomatis tersembunyi. Setiap penyimpanan admin menulis dengan merge, jadi field di luar form tidak hilang. Data bawaan untuk reset dibangun `lib/fresh-data.ts` dari `src/admin/datas/*` (ID deterministik).

## Environment (Vercel)
`NEXT_PUBLIC_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_STORAGE_BUCKET`, `_MESSAGING_SENDER_ID`, `_APP_ID`, `_MEASUREMENT_ID` (Analytics aktif hanya bila ada),
`NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`,
`ADMIN_EMAILS` (**wajib**, email admin dipisah koma; bila kosong `/api/revalidate` menolak permintaan dashboard dan dashboard menampilkan peringatan), opsional `REVALIDATE_TOKEN` (panggilan manual), `NEXT_PUBLIC_ENABLE_DATA_TOOLS` (halaman `/admin/data`; default mati, aktifkan hanya lokal, jangan di produksi). `FIRESTORE_BASE_URL` (server-only) dan `NEXT_DIST_DIR` hanya dipakai e2e dengan server tiruan.
Nama lama `VITE_*` tetap terbaca saat build (dipetakan di `next.config.ts`).

## Perintah
`npm run dev` · `npm run lint` · `npm run typecheck` · `npm test` (unit, vitest) · `npm run build` · `npm start` · `npm run test:e2e` (Playwright, lihat di bawah).

## Logo dan ikon
Logo = foto wajah dalam lingkaran dengan latar gradien oranye brand (bukan kotak). Semua aset dibuat dari `public/km.png` (potret transparan) oleh `node scripts/make-logo.mjs` (memakai sharp; hanya menulis ke `public/`): `logo-face.webp` (avatar navbar), `logo-face.png` (JSON-LD), `favicon.ico` + `favicon-16/32/48.png` (bulat, tangkapan wajah dekat), `icon-192/512.png` (bulat), `apple-touch-icon.png` (persegi penuh; iOS membulatkannya sendiri), `icon-maskable-512.png` (wajah dalam zona aman). Ganti foto: timpa `km.png`, jalankan skrip. Navbar: avatar + cincin gradien berputar saat hover (mati saat reduced-motion) + titik status volt.

## SEO tambahan
- JSON-LD beranda: `Person` (`@id`, gambar, alamat Bogor, `knowsAbout`, `sameAs` dari CMS), `WebSite`, `ProfilePage`; halaman daftar/detail: BreadcrumbList, Blog/CollectionPage, BlogPosting/CreativeWork.
- `sitemap.xml`: `lastmod` dari waktu ubah dokumen Firestore dan gambar sampul (`image:image`).
- RSS: `/blog/feed.xml` (di-link dari `<head>`). Ikon lengkap di `<head>`; manifest punya `id`, kategori, dan shortcut (Proyek, Tulisan, Hubungi saya).
- Opsional: isi `NEXT_PUBLIC_BING_SITE_VERIFICATION` untuk Bing Webmaster Tools. Google tidak perlu tag (properti Domain diverifikasi lewat DNS).

## Pengujian
- **Unit** (`tests/unit`): `lib/format`, `lib/article`, `lib/socials`, `lib/collections` (published/order/featured/slug), `lib/sections` (urutan, kunci Hero/Kontak, menu, navbar, halaman daftar, daftar admin fail-closed), `lib/fresh-data` (jumlah dokumen, ID unik, semua aktif), `admin/lib/form` (bersihkan/validasi/urut/palet/tanggal/skills), `admin/lib/reset` (batch ≤ 400, hapus lalu tulis, idempoten, dengan adapter tiruan). Jalankan `npm test`.
- **E2E sinkronisasi** (`tests/e2e-sections`, `npm run test:e2e:sections`): memakai server Firestore TIRUAN lokal (`mock-firestore.mjs`, via `FIRESTORE_BASE_URL`) dan membangun salinan situs per skenario (`.next-e2e-*`, ±2–3 menit). Skenario "inactive": urutan/mati section, menu & palet, label menu, draf disembunyikan, featured, /projects dan /gallery 404 + sitemap, layanan satu sorotan. Skenario "empty": situs utuh tanpa dokumen apa pun.
- **E2E smoke** (`tests/e2e/smoke.spec.ts`): rute publik, 404 (status), robots/sitemap, header keamanan, luapan horizontal 390/768/1024, menu layar penuh (fokus terkunci, Esc), command palette, pemilih aksen, form kontak (validasi dan honeypot, dilewati bila Formspree tidak tersedia), redirect `/admin` tanpa login. Semua baca-saja; tidak login dan tidak menulis ke Firestore.
  - Lokal: `npm run build` lalu `npm run test:e2e` (memakai Google Chrome terpasang dan menjalankan `next start` di port 4310).
  - Server lain: `E2E_BASE_URL=https://url-preview npm run test:e2e`.
  - CI: `npx playwright install --with-deps chromium` lebih dulu.

## Penanganan error dan loading
`app/error.tsx` (tema situs), `app/global-error.tsx` (gaya inline), `loading.tsx` + `PageSkeleton` untuk `/projects`, `/blog`, `/gallery`, `not-found.tsx` (404 sungguhan). Header keamanan di `next.config.ts`: nosniff, Referrer-Policy, Permissions-Policy, X-Frame-Options, HSTS, dan CSP Report-Only.

## Menambah / mengubah konten
Semua lewat `/admin` (login). Setelah simpan/hapus/saklar, admin memanggil `/api/revalidate` dan menampilkan toast "Tersimpan, situs diperbarui" (atau "...dalam ±5 menit" bila gagal; ISR menyegarkan sendiri ≤ 5 menit). Urutan lewat nomor urut (tombol naik/turun di daftar). Layanan unggulan = saklar "disorot" (satu saja). Screenshot admin: `docs/admin-screens/`.

## Efek (super layer)
Preloader (sekali per sesi), kursor kustom (pointer fine, label via `data-cursor`), transisi halaman (panel signal, WAAPI), tombol magnetik (`data-magnetic`), split-text reveal, scroll-velocity marquee (hero dan Keahlian), command palette (Ctrl/Cmd+K), pemilih aksen (footer dan menu, `localStorage km-accent`), easter egg ketik "km", Analytics lazy.
Semua mati di `prefers-reduced-motion`; kursor/Lenis mati di layar sentuh. Hanya `transform`/`opacity`.

## Aksesibilitas dan warna
Kontras teks semua kombinasi ≥ 4.5:1 (terendah: aksen violet di atas ink-2 = 4.84). Aksen sebagai bentuk di atas paper < 3:1 (signal 2.69, volt 1.00, mint 1.45), jadi di latar paper aksen hanya dekorasi dengan teks ink di atasnya. Fokus keyboard 3px (ink di latar terang), skip link ke `#konten`.

## Isi `legacy/`
Arsip kode Vite lama (tidak bisa dibuild sendiri). Masih berguna sebagai referensi: `legacy/api/og-meta.js` (logika meta bot), `legacy/scripts/*` (sitemap/prerender), `legacy/src/admin` dan `legacy/src/datas`. Aman dihapus setelah V2 stabil di produksi.

## Pekerjaan terbuka
- Jalankan "mulai dari nol" (docs/ROLLOUT.md) sekali agar Firestore memakai struktur Fase 9; lalu isi sertifikat, CV, foto hero, `results`/`challenge`/`solution` proyek.
- Firestore Rules perlu dipasang manual (usulan di `docs/ROLLOUT.md`; tidak diubah otomatis).
- Breadcrumb di halaman detail masih menaut ke halaman daftar; bila daftar dimatikan, tautan itu 404 (dipilih agar detail tetap bisa dibuka lewat tautan langsung).
- Instagram di sosial diturunkan dari `hero.handle` (asumsi), cek kebenarannya.
