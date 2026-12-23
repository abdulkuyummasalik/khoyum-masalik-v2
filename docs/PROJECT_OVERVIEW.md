# Portfolio V2 "Editorial Ink & Signal": Ringkasan Proyek

Portfolio pribadi Khoyum Masalik (Software Engineer, Application Developer IBM Maximo). Target pembaca: HRD dan klien.
Branch kerja: `v2-nextjs`. Versi Vite/React lama ada di `legacy/` (arsip, lihat `docs/LEGACY_OVERVIEW.md`).

## Stack
Next.js 16 (App Router, Turbopack) · React 19 · TypeScript strict · Tailwind v4 (token di `@theme`, `src/app/globals.css`)
· GSAP (parallax hero) · Lenis (smooth scroll) · Firebase (Firestore, Auth, Analytics) · Cloudinary · Formspree + reCAPTCHA · sonner (toast).
Font via `next/font`: Anton, Instrument Serif (italic), Plus Jakarta Sans, JetBrains Mono (+ Outfit khusus admin). Hosting: Vercel.

## Rute
| Rute | Isi |
|---|---|
| `/` | Hero, Tentang, Keahlian, Karya, Pengalaman, Layanan, Sertifikat & CV, Galeri, Testimoni, Tulisan, Kontak (footer) |
| `/projects`, `/projects/[slug]` | Daftar (filter, grid/daftar) dan studi kasus |
| `/blog`, `/blog/[slug]` | Daftar dan artikel (TOC, bagikan) |
| `/gallery`, `/gallery/[slug]` | Masonry dan detail |
| `/login` | Login admin (Firebase Auth), noindex |
| `/admin/**` | Dashboard CMS (client-only, noindex): projects, blog, gallery, testimonials, experience, skills, about, services, certificates, settings |
| `/api/revalidate` | POST; admin memanggilnya setelah simpan dengan token login Firebase (diverifikasi ke Identity Toolkit; batasi dengan `ADMIN_EMAILS`). `REVALIDATE_TOKEN` (header `x-revalidate-token`) hanya untuk panggilan manual/webhook |
| `sitemap.xml`, `robots.txt` | Dihasilkan `app/sitemap.ts` dan `app/robots.ts` (dari Firestore) |

## Struktur `src/`
- `app/(site)/`: situs publik. Layout memasang Navbar, Lenis, Preloader, SiteEffects, CommandPalette, Toaster.
- `app/(admin)/admin/`: admin (tanpa Navbar/efek). `app/login/`: login (tanpa efek).
- `components/`: `Hero`, `Navbar`, `FullMenu`, `sections/*` (Tentang…Kontak), `ui/*` (Button, Chip, Topbar, Marquee, VelocityMarquee, Highlighter, SplitHeading, CountUp, SafeImage, JsonLd, Breadcrumb), `AccentPicker`.
- `components/effects/`: Preloader, Cursor, PageTransition, Magnetic, CommandPalette (+Dialog lazy), EasterEgg, AnalyticsInit. Semua efek kecuali Preloader dan CommandPalette dimuat lewat `SiteEffects` setelah idle/interaksi pertama.
- `lib/`: `site.ts` (konstanta dan fallback), `content.ts` (pembaca data, server), `firestore-server.ts` (REST GET + ISR), `firebase-client.ts` (admin/login), `analytics.ts`, `accent.ts`, `confetti.ts`, `seo.ts`, `scroll.ts`, `socials.ts`, `image-loader.ts`.
- `admin/`: AdminShell, AuthGate, halaman admin, komponen (ImageUpload Cloudinary dll), util.

## Data (Firestore)
Konten publik dibaca lewat REST (GET) di server dengan ISR 300 dtk dan tag `firestore`; admin menulis lewat SDK klien lalu memanggil `/api/revalidate`.
Koleksi: `settings/landing` (hero, about, cta, contact, resume, seo, nav), `projects`, `blog`, `gallery`, `testimonials`, `experience`, `skills`, `services`, `certificates`.
Bila koleksi kosong atau Firestore gagal, halaman memakai fallback di `lib/site.ts` atau menyembunyikan section.
Field yang dipakai halaman baru (opsional): proyek `year, role, challenge, solution, results[{n,l}]`; blog `author` dan penanda isi `## ### > - 1. ```` ; galeri `palet` berisi kode hex.
`src/datas/*` hanya data awal untuk tombol Seed (aktif bila `NEXT_PUBLIC_ENABLE_SEED=true`; Seed per halaman memakai konfirmasi ketik).

## Environment (Vercel)
`NEXT_PUBLIC_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_STORAGE_BUCKET`, `_MESSAGING_SENDER_ID`, `_APP_ID`, `_MEASUREMENT_ID` (Analytics aktif hanya bila ada),
`NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`,
`ADMIN_EMAILS` (disarankan: email admin, dipisah koma; bila kosong, semua akun Firebase Auth boleh memicu revalidasi), opsional `REVALIDATE_TOKEN` (panggilan manual), `NEXT_PUBLIC_ENABLE_SEED` (jangan aktifkan di produksi).
Nama lama `VITE_*` tetap terbaca saat build (dipetakan di `next.config.ts`).

## Perintah
`npm run dev` · `npm run lint` · `npm run typecheck` · `npm test` (unit, vitest) · `npm run build` · `npm start` · `npm run test:e2e` (Playwright, lihat di bawah).

## Logo dan ikon
Logo = foto wajah dalam lingkaran dengan latar gradien oranye brand (bukan kotak). Semua aset dibuat dari `public/km.png` (potret transparan) oleh `node scripts/make-logo.mjs` (memakai sharp; hanya menulis ke `public/`): `logo-face.webp` (avatar navbar), `logo-face.png` (JSON-LD), `favicon.ico` + `favicon-16/32/48.png` (bulat, tangkapan wajah dekat), `icon-192/512.png` (bulat), `apple-touch-icon.png` (persegi penuh; iOS membulatkannya sendiri), `icon-maskable-512.png` (wajah dalam zona aman). Ganti foto: timpa `km.png`, jalankan skrip. Navbar: avatar + cincin gradien berputar saat hover (mati saat reduced-motion) + titik status volt.

## SEO tambahan
- JSON-LD beranda: `Person` (`@id`, gambar, alamat Bogor, `knowsAbout`, `sameAs` dari CMS), `WebSite`, `ProfilePage`; halaman daftar/detail: BreadcrumbList, Blog/CollectionPage, BlogPosting/CreativeWork.
- `sitemap.xml`: `lastmod` dari waktu ubah dokumen Firestore dan gambar sampul (`image:image`).
- RSS: `/blog/feed.xml` (di-link dari `<head>`). Ikon lengkap di `<head>`; manifest punya `id`, kategori, dan shortcut (Proyek, Tulisan, Hubungi saya).
- Opsional: isi `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` untuk verifikasi Search Console lewat meta tag.

## Pengujian
- **Unit** (`tests/unit`): `lib/format`, `lib/article`, `lib/socials`. Jalankan `npm test`.
- **E2E smoke** (`tests/e2e/smoke.spec.ts`): rute publik, 404 (status), robots/sitemap, header keamanan, luapan horizontal 390/768/1024, menu layar penuh (fokus terkunci, Esc), command palette, pemilih aksen, form kontak (validasi dan honeypot, dilewati bila Formspree tidak tersedia), redirect `/admin` tanpa login. Semua baca-saja; tidak login dan tidak menulis ke Firestore.
  - Lokal: `npm run build` lalu `npm run test:e2e` (memakai Google Chrome terpasang dan menjalankan `next start` di port 4310).
  - Server lain: `E2E_BASE_URL=https://url-preview npm run test:e2e`.
  - CI: `npx playwright install --with-deps chromium` lebih dulu.

## Penanganan error dan loading
`app/error.tsx` (tema situs), `app/global-error.tsx` (gaya inline), `loading.tsx` + `PageSkeleton` untuk `/projects`, `/blog`, `/gallery`, `not-found.tsx` (404 sungguhan). Header keamanan di `next.config.ts`: nosniff, Referrer-Policy, Permissions-Policy, X-Frame-Options, HSTS, dan CSP Report-Only.

## Menambah / mengubah konten
Semua lewat `/admin` (login). Setelah simpan, halaman publik direvalidasi otomatis (lewat token login admin); bila gagal, otomatis segar dalam ≤ 5 menit lewat ISR.
Urutan pengalaman: isi "Urutan Tampil" tiap entri. Layanan "Konsultasi IBM Maximo" perlu ditambah di `/admin/services` agar panel sorotnya tampil dari CMS.

## Efek (super layer)
Preloader (sekali per sesi), kursor kustom (pointer fine, label via `data-cursor`), transisi halaman (panel signal, WAAPI), tombol magnetik (`data-magnetic`), split-text reveal, scroll-velocity marquee (hero dan Keahlian), command palette (Ctrl/Cmd+K), pemilih aksen (footer dan menu, `localStorage km-accent`), easter egg ketik "km", Analytics lazy.
Semua mati di `prefers-reduced-motion`; kursor/Lenis mati di layar sentuh. Hanya `transform`/`opacity`.

## Aksesibilitas dan warna
Kontras teks semua kombinasi ≥ 4.5:1 (terendah: aksen violet di atas ink-2 = 4.84). Aksen sebagai bentuk di atas paper < 3:1 (signal 2.69, volt 1.00, mint 1.45), jadi di latar paper aksen hanya dekorasi dengan teks ink di atasnya. Fokus keyboard 3px (ink di latar terang), skip link ke `#konten`.

## Isi `legacy/`
Arsip kode Vite lama (tidak bisa dibuild sendiri). Masih berguna sebagai referensi: `legacy/api/og-meta.js` (logika meta bot), `legacy/scripts/*` (sitemap/prerender), `legacy/src/admin` dan `legacy/src/datas`. Aman dihapus setelah V2 stabil di produksi.

## Pekerjaan terbuka
- Bersihkan data contoh di Firestore: testimoni (4), blog (4), galeri (4, satu gambar mati).
- Isi sertifikat, layanan Maximo, `results`/`challenge`/`solution` proyek, "Urutan Tampil" pengalaman.
- Firestore Rules perlu dicek manual (baca publik, tulis hanya admin; lihat `docs/ROLLOUT.md`).
- Instagram di sosial diturunkan dari `hero.handle` (asumsi), cek kebenarannya.
