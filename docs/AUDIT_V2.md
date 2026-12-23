# Audit V2 (Fase 8): temuan dan status

Dasar: kode di branch `v2-nextjs`, build produksi lokal (`next start`), screenshot dan pemeriksaan otomatis via Chrome (390/768/1024/1920 untuk 9 halaman, 1440 untuk beranda), Lighthouse, trace performa. Status diperbarui setelah perbaikan (kolom Status).

## Kritis
| ID | Temuan | Bukti | Status |
|---|---|---|---|
| K1 | CI GitHub Actions rusak: masih menjalankan `npx vite build`, padahal Vite sudah di-uninstall. Setiap push/PR akan gagal. CI juga tidak menjalankan typecheck. | `.github/workflows/ci.yml:19` | **Diperbaiki.** CI kini menjalankan lint, typecheck, unit test, build, dan e2e (`.github/workflows/ci.yml`). |

## Penting
| ID | Temuan | Bukti | Status |
|---|---|---|---|
| P1 | `/blog` meluap horizontal di 768 dan 1024 px (artikel utama memakai kolom tetap 640px sejak breakpoint `md`). | `BlogBrowser.tsx:34`; pemeriksaan otomatis: `overflowX=true` di 768 dan 1024, elemen `r=944` pada viewport 768 | **Diperbaiki.** Kolom tetap hanya mulai `xl`; `md`/`lg` dua kolom sama lebar; judul `break-words`. Dijaga tes e2e luapan horizontal 390/768/1024. |
| P2 | Form kontak: (a) toast error tertutup dialog modal (top layer), jadi pengguna tidak melihat pesan gagal; (b) tidak ada honeypot anti-spam; (c) kegagalan jaringan menampilkan "Failed to fetch" mentah; (d) token reCAPTCHA yang kedaluwarsa atau sudah dipakai tidak di-reset. | `ContactActions.tsx:49-72, 98-100` | **Diperbaiki.** Pesan error tampil di dalam dialog (`role="alert"`), honeypot `_gotcha`, pesan jaringan ramah, reCAPTCHA di-reset saat gagal dan saat kedaluwarsa. Pengiriman nyata ke Formspree tidak diuji (perlu cek manual). |
| P3 | Open redirect di `/login?next=`: `/\evil.com` lolos filter (`startsWith("/")` dan bukan `//`), padahal browser menganggap `\` sama dengan `/`. | `login/page.tsx:12-13` | **Diperbaiki.** Path divalidasi dengan regex dan `new URL` (origin harus sama). |
| P4 | Tidak ada `error.tsx`, `global-error.tsx`, `loading.tsx`. Error render menampilkan layar bawaan Next tanpa tema. | `find src/app -name error.tsx` kosong | **Diperbaiki.** `error.tsx`, `global-error.tsx` (gaya inline), dan `loading.tsx` + `PageSkeleton` untuk `/projects`, `/blog`, `/gallery`. |
| P5 | Tidak ada Content-Security-Policy dan HSTS eksplisit. | `next.config.ts:37-42` | **Sebagian.** HSTS aktif. CSP dipasang sebagai Report-Only (keputusan D1). |
| P6 | `/api/revalidate`: tanpa rate-limit (tiap permintaan Bearer memanggil Identity Toolkit), dan bila `ADMIN_EMAILS` kosong semua akun Firebase Auth lolos. | `api/revalidate/route.ts:22-37` | **Sebagian.** Rate-limit 20 permintaan/menit/IP ditambahkan; respons error tetap minim (`{ok:false}`). Kebijakan `ADMIN_EMAILS` kosong menunggu keputusan D2; build kini memperingatkan bila kosong. |
| P7 | TBT beranda mobile tidak stabil: 3 run baseline = Perf 100 / 99 / 79 (TBT 76 / 122 / 885 ms). Penyebab dari trace (CPU 4×): Layout pertama 330–990 ms (1.054 objek), long task react-dom 416 ms saat efek ditunda (`SiteEffects`) dipasang, dan efek khusus mouse (kursor, magnetik) ikut dimuat di perangkat sentuh. | trace `Layout dirtyObjects 1054`, `EvaluateScript 2gdfoksog877u.js` (react-dom) | **Sebagian.** Efek mouse (kursor, magnetik) tidak lagi dimuat di layar sentuh; sisa efek dipasang bertahap (satu tahap per idle callback), `SiteEffects` menunggu hingga 5 dtk atau interaksi pertama. Hasil: TBT median beranda mobile 71 ms (run: 113 / 60 / 71 ms), Perf median 99; sebelumnya 76 / 122 / 885 ms. Penyebab Layout awal yang berat tidak dapat dipastikan (uji `content-visibility` tidak konsisten); lihat D4 dan `docs/PERFORMANCE.md`. |
| P8 | Target sentuh di bawah 44px: link email dan telepon di menu layar penuh (23px), tombol salin email di footer (22px di HP). | `FullMenu.tsx:128,135`; `ContactActions.tsx:25-34` | **Diperbaiki.** Link menu dan tombol salin email kini minimal 44px (`min-h-11`). |
| P9 | Preview deployment Vercel bisa terindeks mesin pencari (tidak ada noindex untuk non-production). | `layout.tsx` metadata, `robots.ts` | **Diperbaiki.** Non-production (`VERCEL_ENV`) mendapat `robots: noindex` dan `robots.txt` Disallow semua. |
| P10 | `npm audit --omit=dev`: 5 high. `brace-expansion` bisa diperbaiki otomatis; `@grpc/grpc-js` (dari Firebase) butuh `--force` (lompat versi mayor). | output `npm audit` | **Sebagian.** `npm audit fix` (tanpa `--force`) memperbaiki `brace-expansion`; sisa 4 high di `@grpc/grpc-js` (dependensi Firebase), lihat D6. |
| P11 | Tidak ada tes otomatis (unit maupun e2e). | tidak ada skrip `test` | **Diperbaiki.** 15 unit test (vitest) dan 15 smoke test e2e (Playwright). Tes menemukan bug nyata: `slugify` mengubah huruf beraksen menjadi tanda hubung (sudah diperbaiki; hanya dipakai untuk id heading artikel, bukan URL). |
| P12 | Tidak ada pemeriksaan env saat build: env hilang baru ketahuan di produksi (mis. Analytics atau reCAPTCHA diam-diam mati). | tidak ada skrip | **Diperbaiki.** `next.config.ts` mencetak peringatan (nama saja, tanpa nilai) saat build bila env penting hilang. `.env.example` diperbarui. |
| P13 | (ditemukan saat uji) Build gagal tanpa env Firebase: `getAuth` melempar `auth/invalid-api-key` saat prerender `/login` dan `/admin`. Build CI atau Vercel dengan env hilang gagal total dengan pesan tidak jelas. | `lib/firebase-auth.ts`, log build | **Diperbaiki.** Init Auth dibungkus; `AuthGate` dan `/login` aman bila Auth tidak aktif. |
| P14 | (ditemukan saat uji) Timeout 8 dtk Firestore juga berlaku saat membaca body; `res.json()` di luar `try/catch` melempar `TimeoutError` saat render, dan sebuah build gagal di `/gallery/brightnest`. | `lib/firestore-server.ts:45-70` | **Diperbaiki.** Baca JSON di dalam `try/catch`, satu retry, gagal total → fallback. |
| P15 | (ditemukan saat uji zoom 400%/layar 320px) Kontrol slider testimoni meluap ±4px di 320px. | `TestimonialSlider.tsx:61` | **Diperbaiki** (`flex-wrap`); lebar 320 ditambahkan ke tes e2e luapan. |

## Kecil
| ID | Temuan | Bukti | Status |
|---|---|---|---|
| C1 | Gambar mati (data contoh: StellarWorks, cover blog "Meningkatkan UX…") tampil sebagai kotak kosong polos. | screenshot beranda (Galeri dan Tulisan) | **Diperbaiki.** `SafeImage` untuk gambar `fill` yang gagal menampilkan latar bergaris halus (bentuk kartu terjaga). |
| C2 | Pemilih aksen di footer: swatch oranye tak terlihat di latar oranye (hanya cincin). | screenshot footer | **Diperbaiki.** Swatch aksen di footer memakai border ink. |
| C3 | `.env.example` masih memakai nama `VITE_*` dan tidak memuat `ADMIN_EMAILS`/`REVALIDATE_TOKEN`. | `.env.example` | **Diperbaiki.** `.env.example` memakai `NEXT_PUBLIC_*`, `ADMIN_EMAILS`, `REVALIDATE_TOKEN`. |
| C4 | Halaman 404 menulis log "font preloaded but not used" di konsol. Murni peringatan Next, tidak berdampak. | konsol `/nope` | Dibiarkan |
| C5 | Gambar sampul/avatar dengan `alt=""` (dekoratif): 3 di beranda. Sudah benar secara semantik karena teks pendamping ada. | pemeriksaan otomatis | Dibiarkan |

## Hasil akhir pemeriksaan
- Lint, typecheck, 15 unit test, build, dan 15 e2e lulus. Build tanpa env Firebase juga lulus (uji CI-like).
- Crawl 17 halaman internal: tidak ada link rusak; semua anchor beranda punya target; semua `target="_blank"` ber-`noopener`.
- Zoom 200% (640px) dan 400% (320px): tidak ada luapan horizontal setelah perbaikan P15.
- Lighthouse: Accessibility 100, Best Practices 100, SEO 100 di semua halaman (median 3 run); lihat `docs/PERFORMANCE.md`.

## Hasil yang sudah baik (tanpa perbaikan)
- Tanpa error konsol dan tanpa hydration warning di 9 halaman × 4 ukuran layar. Tidak ada link `#`/kosong yang dirender, tidak ada gambar rusak selain data contoh, satu `<main>` per halaman.
- 404 benar-benar berstatus 404, noindex. URL lama (`/projects/:slug`, `/gallery/:slug`, `/blog/:slug`, `/login`, `/admin/*`) identik dengan V2, jadi redirect tidak diperlukan.
- Render artikel memakai teks React (tanpa HTML mentah); JSON-LD di-escape `<`; link CMS lewat `isHttpUrl`. Tidak ada nama env server (`REVALIDATE_TOKEN`, `ADMIN_EMAILS`) di bundle klien.
- Listener/observer/interval di komponen efek punya cleanup. Menu layar penuh `inert` saat tertutup.
- OG image default 1200×630; semua route punya OG/Twitter, canonical, JSON-LD valid.

## Perlu keputusan Anda
| ID | Pertanyaan | Opsi | Rekomendasi |
|---|---|---|---|
| D1 | CSP: enforce atau report-only? (saat ini Report-Only; pelanggaran hanya tercatat di konsol browser) | (a) enforce sekarang; (b) report-only dulu, enforce setelah preview bersih; (c) tanpa CSP | (b). Admin (Firebase Auth) tidak bisa saya uji tanpa login, jadi CSP yang memblokir bisa mengunci admin. Report-only aman. |
| D2 | `ADMIN_EMAILS` kosong: izinkan semua akun Firebase? | (a) tetap (permisif); (b) fail-closed: revalidasi ditolak sampai `ADMIN_EMAILS` diisi | (b), tetapi isi `ADMIN_EMAILS` di Vercel dulu agar revalidasi admin tidak diam-diam mati (ISR 5 menit tetap jalan). |
| D3 | Firestore Rules dan sign-up Firebase Auth. Saya tidak bisa membaca aturan aktif. | Cek di Console: baca publik, tulis hanya email admin; matikan pendaftaran email/password baru | Lakukan sebelum rilis (lihat `docs/ROLLOUT.md`). Ini pagar keamanan admin yang sebenarnya; `AuthGate` hanya di sisi klien. |
| D4 | Optimasi layout beranda lebih jauh (`content-visibility:auto`, memecah section). Uji saya tidak menunjukkan hasil konsisten. | (a) biarkan; (b) coba bertahap dengan pengukuran di produksi | (a) sekarang; ukur di URL produksi (latensi nyata) lalu putuskan. |
| D5 | Hapus `legacy/` setelah V2 stabil. | Sekarang / setelah 1–2 minggu di produksi | Setelah stabil, karena rollback lewat git tetap perlu referensinya. |
| D6 | `npm audit fix --force` (grpc-js, mayor) | Jalankan / tunda | Tunda; risiko mematahkan Firebase lebih besar daripada dampak (library itu tidak dipakai di sisi klien publik). |

## Data contoh di CMS (tidak diubah)
- Testimoni (4): Bima Pratama, Sari Rahma, Dimas Wijaya, Alya N. (avatar `i.pravatar.cc`, kutipan generik).
- Blog (4): "Meningkatkan UX dengan Animasi Halus di React" (cover mati), "Membangun Design System Kecil untuk Tim", "Optimasi Web: Bundle, Caching, dan Lazy Loading", "Memahami CSS Grid & Flexbox Secara Mendalam" (isi paragraf pengisi yang sama, cover Unsplash).
- Galeri (4): BrightNest, NovaLaunch, PixelWave, StellarWorks (foto stok Unsplash, teks identik; StellarWorks gambarnya mati).
