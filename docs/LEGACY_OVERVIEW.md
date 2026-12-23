> Arsip: dokumentasi versi Vite/React lama (folder `legacy/`). Dokumen aktif ada di `PROJECT_OVERVIEW.md`.

# PROJECT OVERVIEW — Portfolio Khoyum Masalik

> Dokumen acuan untuk sesi berikutnya. Dibuat dari analisis read-only repo (tidak ada kode yang diubah).
> Snapshot awal: commit `bf443dd`. Diperbarui setelah 3 fase perubahan (lihat "Riwayat perubahan" di bawah). Working tree: `package-lock.json` punya perubahan lama yang ikut ter-commit di Fase 3.

## 1. Gambaran umum

Website portofolio pribadi **Khoyum Masalik (Abdul Kuyum Masalik)** — Software Engineer / Fullstack Web Developer (lulusan SMK Wikrama Bogor 2026, jurusan PPLG). Domain produksi: `https://www.abdulkuyummasalik.my.id`.

- **Untuk siapa:** tech recruiter/HRD dan calon klien freelance (Indonesia & remote). Konten berbahasa Indonesia.
- **Bentuk:** SPA satu halaman utama (landing berisi banyak section) + halaman daftar/detail untuk Proyek, Galeri, Blog, ditambah **panel admin CMS** (`/admin`) untuk mengelola semua konten.
- **Konten tidak hardcode di komponen publik**: semua dibaca dari **Firebase Firestore**. File `src/datas/*.js` hanya dipakai sebagai **data seed** untuk admin.
- Ada `SEO_ACTION_PLAN.md` (rencana SEO/arsitektur) di root repo.

## 2. Tech stack & versi

| Area                        | Pilihan                                                                                                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework                   | React **19.2** (JSX, bukan TypeScript), CSR murni                                                                                                                   |
| Build tool                  | **Vite 8 beta** (`^8.0.0-beta.13`, dipaksa lewat `overrides`) + `@vitejs/plugin-react` 5                                                                            |
| Routing                     | `react-router-dom` 6.30 (`BrowserRouter`, future flags v7 diaktifkan)                                                                                               |
| Styling                     | **Tailwind CSS 4.1** (`@tailwindcss/vite`, tanpa `tailwind.config`), `tw-animate-css`, `shadcn/tailwind.css`; shadcn config (`components.json`, style new-york, JS) |
| Animasi                     | `gsap` 3.14 (+ ScrollTrigger, InertiaPlugin), `motion` 12 (`motion/react`), canvas/WebGL kustom (SplashCursor, DotGrid)                                             |
| Backend/BaaS                | **Firebase 12**: Firestore (konten), Auth (login admin), Analytics                                                                                                  |
| Upload gambar               | **Cloudinary** (unsigned upload preset, via `fetch`)                                                                                                                |
| Form kontak                 | `@formspree/react` + `react-google-recaptcha`                                                                                                                       |
| SEO                         | `react-helmet` 6 (+ JSON-LD), `api/og-meta.js`, `scripts/generate-sitemap.js`                                                                                       |
| Ikon                        | `lucide-react` 0.564, `react-icons` 5                                                                                                                               |
| Dependency dihapus (Fase 3) | lenis, gl-matrix, @use-gesture/react, radix-ui, class-variance-authority, clsx, tailwind-merge                                                                      |
| Toast                       | `sonner`                                                                                                                                                            |
| Lint                        | ESLint 9 (flat config) + react-hooks, react-refresh                                                                                                                 |
| Package manager             | **npm** (`package-lock.json`)                                                                                                                                       |
| Hosting                     | **Vercel** (`vercel.json`, folder `api/` = serverless function)                                                                                                     |

Alias: `@` → `src` (vite.config.js & jsconfig.json). Belum ada folder tests / TypeScript.

## 3. Struktur folder

```
.
├─ api/og-meta.js            Vercel serverless: HTML meta/OG/JSON-LD khusus bot crawler
├─ shared/firestore.js       Helper bersama parseFirestoreValue/Doc (dipakai og-meta & generate-sitemap)
├─ scripts/generate-sitemap.js  Dijalankan setelah `vite build`; tulis sitemap.xml & robots.txt dari Firestore
├─ public/                   km.png (favicon/avatar), robots.txt, sitemap.xml (di-generate & ter-commit)
├─ index.html                Shell SPA: font Google, meta fallback OG/Twitter, <title>
├─ vercel.json               Rewrites (bot UA → /api/og-meta; sisanya → index.html) + header sitemap/robots
├─ SEO_ACTION_PLAN.md        Dokumen strategi SEO
├─ .env / .env.example       Variabel VITE_* (.env di-gitignore)
├─ src/
│  ├─ main.jsx               Entry (StrictMode)
│  ├─ App.jsx                Router, Home (susunan section), layout global (DotGrid, SplashCursor, PageLoader, Toaster)
│  ├─ index.css              Tailwind + token tema (dark) + font + keyframes loader + util `.km-container`
│  ├─ sections/index.js      Barrel section landing (Hero eager, sisanya React.lazy)
│  ├─ hooks/useMediaQuery.js Hook/helper media query (reduced-motion, layar kecil/touch)
│  ├─ context/SettingsContext.jsx  Memuat settings/{landing,nav,footer,seo,visibility} + cache localStorage
│  ├─ lib/firebase.js        Init Firebase (auth, db, analytics)
│  ├─ lib/cloudinary.js      uploadImageToCloudinary()
│  ├─ lib/typedConfirm.js    Pemicu dialog "ketik untuk konfirmasi" (Seed/Reset)
│  ├─ components/            Section landing, halaman publik, efek visual, Seo, ProtectedRoute
│  ├─ components/ui/         AdminModal, AdminTable, ImageUpload (dipakai halaman admin)
│  ├─ layouts/AdminLayout.jsx  Shell admin (sidebar + Outlet)
│  ├─ pages/admin/           Login + 10 halaman CRUD/pengaturan admin + Dashboard (seed/reset)
│  ├─ datas/*.js             Data seed/default (lihat §5)
│  └─ assets/                (kosong; react.svg & CV pdf dihapus)
```

## 4. Halaman & routing

Semua route didefinisikan di [App.jsx](../src/App.jsx). Rute publik `/projects*`, `/gallery*`, `/blog*` hanya terdaftar bila `visibility.page_*` ≠ false.

| Route                                                                                                             | Komponen                                         | Keterangan                                                    |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------- |
| `/`                                                                                                               | `Home`                                           | Landing: Navbar, lalu section berurutan (lihat bawah), Footer |
| `/projects`, `/projects/:slug`                                                                                    | `ProjectsPage`, `ProjectDetailPage` (lazy)       | Daftar & studi kasus proyek                                   |
| `/gallery`, `/gallery/:slug`                                                                                      | `GalleryPage`, `GalleryDetailPage` (lazy)        | Galeri visual                                                 |
| `/blog`, `/blog/:slug`                                                                                            | `BlogPage`, `BlogDetailPage` (lazy)              | Artikel                                                       |
| `/login`                                                                                                          | `Login`                                          | Login Firebase Auth (email/password)                          |
| `/admin` (+ `projects, gallery, services, blog, testimonials, about, skills, experience, certificates, settings`) | `ProtectedRoute` → `AdminLayout` → halaman admin | Panel CMS                                                     |

Path tak dikenal → `NotFound` (halaman 404 dark, noindex, tombol ke beranda).

**Urutan section landing** (masing-masing bisa disembunyikan lewat `settings/visibility`): Hero → About → Skills → Services → Projects (maks 6 pertama) → ExperienceEducation → Certificates → Gallery → Resume (embed Google Drive PDF) → Testimonials → Blog → Contact (Formspree + reCAPTCHA) → CTA (WhatsApp/email) → Footer (ImageTrail).

Navigasi (Navbar) diambil dari `settings/nav`: item bertipe `section` (scroll ke id; jika di halaman lain, navigate ke `/` dengan `state.scrollTo`) atau `page` (route).

Hero: ProfileCard, TextType (efek ketik), CurvedLoop (teks marquee melengkung).

## 5. Data & konten

**Sumber kebenaran = Firestore.** Komponen publik tidak mengimpor `src/datas`. Admin yang mengimpor `datas/*` untuk tombol **Seed** (per modul, atau "Seed Semua Data" di AdminDashboard; ada juga Reset).

| Data                                                                          | Firestore                                          | Seed file                                | Dipakai di                                                  |
| ----------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------- |
| Hero, kontak (formspreeId, email), CTA (WA/email URL), resume (googleDriveId) | `settings/landing`                                 | `datas/landing.js`                       | Hero, Contact, CTA, Resume                                  |
| Menu navbar                                                                   | `settings/nav`                                     | `datas/nav.js`                           | Navbar                                                      |
| Footer (nav, bio) + gambar trail                                              | `settings/footer`                                  | `datas/footer.js`                        | Footer                                                      |
| SEO global & per halaman                                                      | `settings/seo`                                     | `datas/seo.js`                           | Seo.jsx, api/og-meta.js                                     |
| Visibility section/halaman                                                    | `settings/visibility`                              | (default di SettingsAdmin)               | App, Navbar                                                 |
| About                                                                         | doc `about/data`                                   | `datas/about.js`                         | About                                                       |
| Skills                                                                        | doc `skills/data`                                  | `datas/skills.js`                        | Skills                                                      |
| Projects                                                                      | koleksi `projects`                                 | `datas/projects.js` (`featuredProjects`) | Projects, ProjectsPage, ProjectDetailPage, og-meta, sitemap |
| Services                                                                      | koleksi `services` (urut `number`)                 | `datas/services.js`                      | Services                                                    |
| Experience/Education                                                          | koleksi `experience`                               | `datas/experienceEducation.js`           | ExperienceEducation                                         |
| Certificates                                                                  | koleksi `certificates` (urut `tanggal_didapatkan`) | — (tidak ada seed)                       | Certificates                                                |
| Gallery                                                                       | koleksi `gallery`                                  | `datas/gallery.js`                       | Gallery\*                                                   |
| Blog                                                                          | koleksi `blog`                                     | `datas/blog.js`                          | Blog\*                                                      |
| Testimonials                                                                  | koleksi `testimonials`                             | `datas/testimonials.js`                  | Testimonials                                                |

**Gambar:** URL eksternal (Cloudinary `res.cloudinary.com/ddku7tcxr/...`, Unsplash, picsum, pravatar). Upload baru lewat `ImageUpload` → Cloudinary folder `portfolio-khoyum-masalik/<modul>`. Aset lokal hanya `public/km.png`.

**Cara mengubah konten:** login di `/login` → `/admin/<modul>` → CRUD. Mengubah `src/datas/*.js` **tidak** mengubah situs live kecuali di-seed ulang ke Firestore (Seed menimpa data!).

**Cache:** `SettingsContext` menyimpan settings di `localStorage` (`km_portfolio_global_settings_v2`) → pengunjung lama melihat data cache dulu, lalu di-refresh dari Firestore.

## 6. Komponen

**Section landing (data-driven, fetch sendiri):** Hero, About, Skills, Services, Projects, ExperienceEducation, Certificates, Gallery, Resume, Testimonials, Blog, Contact, CTA, Footer, Navbar.

**Reusable / utilitas visual:** `SectionHeader` (judul section, memakai `AnimatedContent`), `CardGlare`, `ElectricBorder` (dipakai hampir di semua tempat), `AnimatedContent` (GSAP ScrollTrigger), `Carousel` (Testimonials), `PageLoader`, `Seo`, `ProtectedRoute`.

**Efek global/spesifik:** `DotGrid` + `SplashCursor` (WebGL fluid, 1271 baris) dirender di `App` (lazy) **hanya** di desktop, bukan `/admin`/`/login`, dan tanpa `prefers-reduced-motion`; `ImageTrail` (Footer), `TextType`/`CurvedLoop`/`ProfileCard` (Hero).

**Admin:** `AdminLayout`, `AdminModal`, `AdminTable`, `ImageUpload`, `TypeToConfirm` (dialog ketik-nama-modul untuk Seed; Reset dashboard tetap "RESET SEMUA"), + halaman `*Admin.jsx`. Pola tiap halaman admin: ambil koleksi → tabel → modal form → `setDoc/addDoc/deleteDoc` + tombol Seed.

Duplikasi pola: halaman daftar/detail (Projects/Gallery/Blog) masing-masing `getDocs(collection(...))` seluruh koleksi lalu filter slug di client.

## 7. Styling & desain

- **Dark-only** (token oklch di `:root`; tidak ada toggle/dark-mode switch; `Toaster theme="dark"`). Latar `neutral-950` + DotGrid ungu (`#271E37` / aktif `#5227FF`). Aksen utama `--km-accent #60a5fa` (biru/sky), per-section memakai warna berbeda.
- **Font** (Google Fonts di `index.html`): Plus Jakarta Sans (body), Outfit (heading), JetBrains Mono (kode).
- **Layout:** `.km-container` (`max-w-5xl`), Tailwind responsif (`md:`/`sm:`). Banyak class utility langsung di JSX; tidak ada file CSS per komponen.
- **Animasi:** GSAP (scroll reveal, typing, dot grid), motion, WebGL fluid cursor, loader awal & loader antar-route.

## 8. Fitur lain

- **Form kontak:** Formspree (id dari `settings/landing.contact.formspreeId`, fallback hardcode `mvgrkprr`) + reCAPTCHA v2 (`VITE_RECAPTCHA_SITE_KEY`); tombol kirim abu-abu sebelum captcha lolos.
- **SEO:** `Seo.jsx` (react-helmet: title/desc/OG/Twitter/canonical/keywords + JSON-LD @graph WebSite/Person/halaman); `api/og-meta.js` membaca Firestore via REST untuk bot (UA WhatsApp/LinkedIn/Telegram/Googlebot, dll) lewat rewrite `vercel.json`; `generate-sitemap.js` + `robots.txt` (Disallow `/admin`, `/login`).
- **Analytics:** Firebase Analytics (`getAnalytics`, selalu diinisialisasi di browser).
- **Auth:** Firebase Auth; proteksi hanya di sisi client (`ProtectedRoute`) — keamanan sebenarnya bergantung pada **Firestore Security Rules** (tidak ada di repo).
- **i18n:** tidak ada (hardcode Bahasa Indonesia; `lang="en"` di index.html).
- **Integrasi lain:** Cloudinary, Google Drive (embed CV), WhatsApp deep link, Unsplash (gambar OG default).

## 9. Konfigurasi & deploy

**Env (`.env.example`):** `VITE_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_STORAGE_BUCKET`, `_MESSAGING_SENDER_ID`, `_APP_ID`, `_MEASUREMENT_ID`, `VITE_RECAPTCHA_SITE_KEY`.
`VITE_CLOUDINARY_CLOUD_NAME` dan `VITE_CLOUDINARY_UPLOAD_PRESET` kini ada di `.env.example`. (`.env` lokal ada & di-gitignore; isinya tidak dibaca di dokumen ini.)
`api/og-meta.js` dan `generate-sitemap.js` memakai `VITE_FIREBASE_PROJECT_ID` dengan fallback `portfolio-khoyum-masalik`.

**Scripts:**

- `npm run dev` — Vite dev server
- `npm run build` — `vite build && node scripts/generate-sitemap.js` (butuh internet ke Firestore; menimpa `public/sitemap.xml` & `public/robots.txt` + tulis ke `dist/`)
- `npm run preview`, `npm run lint`

**Lokal:** `npm install` → salin `.env.example` ke `.env` dan isi → `npm run dev`. (Admin login butuh user di Firebase Auth.)
**Deploy:** Vercel (build `npm run build`, output `dist`). Pastikan env var diset di Vercel (termasuk Cloudinary). `vercel.json` rewrite `/(.*)` → `/index.html` untuk SPA.

## 10. Temuan

### Konten usang / placeholder

- `datas/projects.js`: `liveUrl`/`repoUrl` banyak bernilai `"#"` (cek apakah di Firestore sudah diisi). `datas/experienceEducation.js`: semua `link: '#'`.
- `datas/blog.js`, `gallery.js`, `testimonials.js`: konten **contoh/dummy** (gallery: teks `desc/tujuan/palet/potensi` identik di semua item, nama klien/brand fiktif; testimoni dengan avatar pravatar.cc & nama generik; blog dengan isi generik, `url: "#"`). Jika ini yang ter-seed di produksi, perlu diganti dengan konten asli.
- ~~`datas/gallery.js` URL Unsplash `auto-format`~~ — diperbaiki (Fase 3).
- `datas/about.js`: stat "3 Tahun Pengalaman" / "10 Sertifikat" / "5 Proyek" — perlu diverifikasi akurat (pengalaman kerja di timeline dimulai 2025).
- Inkonsistensi data: `datas/experienceEducation.js` memuat "Backend Developer Jan–Jun 2026" dan "Freelance … Jan 2025 – Sekarang". `jobTitle` JSON-LD sudah diubah ke "Software Engineer" (Fase 1).
- `index.html` kini `lang="id"` (Fase 1). og:image default = foto stok Unsplash (bukan gambar brand).
- `datas/footer.js` `footerNav` memakai `#home`, `#cta` dsb. — cek id-nya benar-benar ada di tiap section.

### Kode tidak terpakai / duplikat

- ~~`LogoLoop.jsx` tidak terpakai~~ — **koreksi**: dipakai oleh `Skills.jsx` (import `./LogoLoop` bertanda kutip tunggal lolos dari pencarian awal). Dibiarkan.
- ~~Dependency tak terpakai~~ — 7 paket sudah di-uninstall (Fase 3). `shadcn` (devDep) tetap, hanya untuk `shadcn/tailwind.css`; tidak ada `src/lib/utils.js` (`cn`) meski `components.json` menunjuknya.
- ~~Aset tak terpakai `react.svg` & CV pdf~~ — dihapus (Fase 3).
- ~~`@apply` duplikat di `index.css`~~ — dihapus (Fase 3).
- `parseFirestoreValue` sudah digabung ke `shared/firestore.js`. Masih ada: tiga blok query (projects/blog/gallery) di og-meta nyaris identik.
- Pola fetch+loading+filter slug diulang di banyak komponen (tidak ada hook/service data bersama).
- (Belum diperiksa lagi) `Seo` dipasang di `App.jsx` dengan `pageKey` saja untuk halaman detail (tanpa `itemData`), sehingga cabang schema per-item (`SoftwareApplication`/`BlogPosting`) di `Seo.jsx` mungkin tidak pernah terpakai kecuali halaman detail memasang `Seo` sendiri — perlu dicek.
- Import `ValidationError`, dll. sudah dipakai; hanya 1 `console.log` tersisa di src.

### SEO / performa / aksesibilitas

- CSR murni: `<title>`/meta tergantung Firestore + Helmet; `Seo` return `null` sampai settings termuat. Mitigasi bot lewat `api/og-meta`.
- ~~`og-meta.js` tanpa escape & redirect berulang~~ — diperbaiki (Fase 1): semua nilai di-escape (HTML & JSON-LD), path disanitasi, redirect/meta-refresh dihapus. Catatan desain: Googlebot/Bing untuk `/projects|blog|gallery/:slug` tetap dilayani HTML ringkas dari `og-meta` (bukan SPA).
- `vercel.json`: rewrite bot catch-all kini mengecualikan `/api/`, `/assets/`, dan path berekstensi file (km.png, sitemap.xml, robots.txt, dll).
- `sitemap.xml` di-generate saat build dengan batas `pageSize=100` dan butuh jaringan; jika Firestore gagal, sitemap hanya berisi URL statis; lastmod memakai `updatedAt/createdAt` bila ada.
- Performa: efek berat kini dibatasi (desktop, non-admin, non-reduced-motion), section landing & Footer lazy-load (bundle utama ±6,9 MB → ±1,6 MB, `react-icons` terpisah), gambar below-fold `loading="lazy" decoding="async"`. Masih terbuka: seluruh koleksi di-fetch untuk halaman detail; Firebase Analytics tanpa consent.
- Aksesibilitas: efek gerak tanpa penanganan `prefers-reduced-motion` (belum diverifikasi), reCAPTCHA wajib, `Toaster` dark-only, teks kontras rendah (`text-foreground/60-70`) perlu dicek. Halaman 404 sudah ada.
- Keamanan: kunci Firebase client memang publik, jadi **Firestore & Storage rules adalah satu-satunya pelindung** admin — rules tidak ada di repo; tombol "Reset" admin menghapus data permanen. Cloudinary unsigned preset terekspos di client (normal, tapi batasi preset).
- `SettingsContext` cache localStorage: perubahan di admin baru terlihat setelah refetch (pengunjung lama dapat data usang sesaat).
- Vite 8 **beta** + `overrides` → risiko kompatibilitas plugin (`@vitejs/plugin-react`, `@tailwindcss/vite`).
- `git status`: `package-lock.json` modified (+17 baris) belum di-commit — cek penyebabnya sebelum commit.

### Hal yang perlu diperhatikan sebelum update

1. Ubah konten lewat **admin/Firestore**, bukan `datas/*.js` (kecuali ingin mengganti seed). Seed kini butuh ketik nama modul, tapi tetap hindari Seed/Reset di data produksi — itu menimpa/menghapus.
2. `npm run build` memanggil Firestore dan **menulis ulang** `public/sitemap.xml`/`robots.txt` (akan muncul di git diff).
3. Nama field Firestore tidak seragam (mis. `tanggal_didapatkan`, `number` string pada services) — cek form admin terkait sebelum mengubah skema.
4. Struktur section/visibility key harus sinkron di: `App.jsx`, `SettingsAdmin.jsx`, `Navbar`, `footerNav`.
5. Jika menambah route detail baru, update juga `vercel.json` (rewrite bot), `api/og-meta.js`, dan `generate-sitemap.js`.

## Pertanyaan untuk Anda

1. Apakah konten di Firestore produksi sudah **diganti dengan data asli** (blog, galeri, testimoni), atau masih berupa seed dummy dari `src/datas`?
2. Update apa yang akan dilakukan selanjutnya (konten, desain, fitur, SEO, performa)? Apakah boleh membersihkan dependency/komponen tak terpakai (`LogoLoop`, `lenis`, `gl-matrix`, dll.)?
3. Apakah `jobTitle: "Senior Software Engineer"` di JSON-LD sengaja, atau sebaiknya "Software Engineer"?
4. Apakah Firestore/Storage Security Rules sudah dikonfigurasi (hanya admin yang boleh menulis)? Bisa dibagikan salinannya untuk dicatat?
5. Variabel Cloudinary (`VITE_CLOUDINARY_*`) sudah diset di `.env` & Vercel? Mau ditambahkan ke `.env.example`?
6. Apakah efek `SplashCursor`/`DotGrid` harus dipertahankan di mobile/halaman admin, atau boleh dimatikan demi performa?
7. Perlu dukungan bahasa ganda (ID/EN) atau mode terang? Saat ini dark-only dan Indonesia-only.
8. Link `liveUrl`/`repoUrl` proyek yang masih `#` — apakah ada URL asli untuk diisi, atau sengaja disembunyikan (proyek privat)?
9. Berkas `src/assets/CV-ABDULKUYUMMASALIK.pdf` dan `.push` di `.gitignore`: masih diperlukan?

## Riwayat perubahan

| Commit               | Ringkasan                                                                                                                                                                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Fase 1 — Bug & SEO   | og-meta: escape HTML/JSON-LD, sanitasi path, tanpa redirect; vercel.json: bot rewrite tidak menangkap aset statis; jobTitle → "Software Engineer"; `lang="id"`; halaman 404; dialog ketik-nama-modul untuk semua Seed (+ Seed Semua); helper `shared/firestore.js` |
| Fase 2 — Performa    | DotGrid/SplashCursor hanya desktop & non-admin & non-reduced-motion (lazy); reduced-motion untuk AnimatedContent/TextType/ImageTrail; lazy-load section & Footer dengan retry scroll `state.scrollTo`; `loading="lazy" decoding="async"`                           |
| Fase 3 — Pembersihan | Hapus 7 dependency tak terpakai, `react.svg`, CV pdf; `@apply` duplikat; env Cloudinary di `.env.example`; fix URL Unsplash gallery. `LogoLoop.jsx` dipertahankan (dipakai Skills)                                                                                 |

### Update: logo pengalaman

- Koleksi `experience` punya field opsional `logo` (URL gambar). `ExperienceEducation.jsx` menampilkannya di kotak putih rounded 40px (`object-contain`, Cloudinary f_auto,q_auto,w_96); tanpa logo tampilan lama.
- Admin Experience: input logo via `ImageUpload` (modul `pengalaman`).
- Seed `datas/experienceEducation.js`: ditambah entri id 0 (PT. Anagile Kharisma Utama, Application Developer IBM Maximo, Okt 2026 – Sekarang) dan logo untuk 5 instansi. Sorting memakai `orderId` naik, jadi id 0 tampil paling atas.
- JSON-LD (`Seo.jsx`, `og-meta.js`) tidak memakai data pengalaman — tidak terpengaruh.

## Update optimasi (putaran 2)

- **Struktur baru:** `shared/firestore.js`; `scripts/prerender-routes.js` (HTML statis /projects /gallery /blog; build = vite build → generate-sitemap → prerender); `src/lib/{data,image,url,iconRegistry,firebaseAuth,typedConfirm}.js`; `src/hooks/useMediaQuery.js`; `src/components/{DynamicIcon,NoIndex,NotFound}.jsx`.
- **Aset (public/):** favicon.ico/16/32/48, apple-touch-icon, icon-192/512, icon-maskable-512, site.webmanifest, og-default.png (1200×630), km.webp (+ km.png terkompres), fonts/\*.woff2 (self-host, latin).
- **Data:** komponen publik memakai `lib/data.js` (cache + dedupe, query `where slug` + `limit(1)`, landing proyek `limit(6)`); Firestore **Lite**; Auth hanya di chunk admin; Analytics lazy.
- **Cache (vercel.json):** `/assets`, `/fonts` immutable 1 tahun; gambar statis 30 hari; index/sitemap/robots/manifest must-revalidate; header keamanan dasar. `SettingsContext` cache localStorage v3 + TTL + SWR.
- **SEO:** `Seo.jsx` baru (JSON-LD + BreadcrumbList, noindex admin/login/404), sitemap dengan image + lastmod.
- Temuan selesai: lint bersih, ElectricBorder/animasi berhenti di luar viewport, bundle utama ±107 kB.
- Riwayat: Fase 0–4 + logo pengalaman; hasil ukur di `docs/PERFORMANCE.md`.

## Update redesain (Desember 2026)

- **Arah desain:** editorial — hitam hangat (`--background` oklch hue 75), aksen lime `--km-accent` `#c6f135` (teks di atas aksen: `--km-accent-fg`). Token & util baru di `index.css`: `.km-label`, `.km-chip`, `.km-btn(-primary|-ghost)`, `.km-frame`, `.km-bg`, `.km-container-wide`, `.km-rise` (animasi masuk CSS, mati di reduced-motion).
- **Hero** ditulis ulang (H1 nyata, status karier, 2 CTA, stack, foto bersih). Status bisa diganti lewat `landing.hero.status`.
- **Dihapus:** `SplashCursor`, `DotGrid`, `CurvedLoop`, `TextType`, `ImageTrail`, `ProfileCard`. `ElectricBorder` kini wrapper statis (API props sama, tanpa canvas).
- **SectionHeader** jadi kicker + judul besar rata kiri + garis tipis (props lama tetap diterima, `align` diabaikan).
- **Urutan landing:** Hero → Projects → Experience → Skills → Services → Certificates → About → Gallery → Resume → Testimonials → Blog → Contact → CTA.
- Warna biru/hijau/sky Tailwind di komponen publik diganti ke `--km-accent`.
