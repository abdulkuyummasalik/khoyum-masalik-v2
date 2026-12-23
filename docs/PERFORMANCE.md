# PERFORMANCE — Baseline & Hasil

Diukur dengan Lighthouse (CLI via `npx lighthouse`, Chrome headless lokal) pada build produksi lokal
(`npm run build && npm run preview`, `http://localhost:4173/`), halaman `/`. Throttling bawaan Lighthouse
(mobile: Slow 4G + CPU 4x; desktop: preset desktop). Data Firestore asli dibaca (read-only).
Catatan: angka bergantung mesin & jaringan; gunakan untuk perbandingan relatif.

## Baseline (sebelum Fase 1 dari putaran optimasi ini)

| Metrik | Mobile | Desktop |
|---|---|---|
| Performance | **26** | **53** |
| Accessibility | 96 | 100 |
| Best Practices | 77 | 77 |
| SEO | 100 | 100 |
| FCP | 5.0 s | 0.4 s |
| LCP | 11.3 s | 2.8 s |
| TBT | 51.700 ms | 530 ms |
| CLS | 0.016 | 0.005 |
| Speed Index | 22.1 s | 7.1 s |
| Total transfer | 6.242 KiB | 6.153 KiB |

Bundle JS (build): `index-*.js` 1.560 kB, chunk `si-*.js` (react-icons/si lengkap) 4.973 kB, sisanya kecil.

Temuan utama baseline:
- Skrip utama menghabiskan >100 detik scripting di mobile (CPU throttle): loop `requestAnimationFrame` `ElectricBorder`
  (canvas, 10 oktaf noise) berjalan terus-menerus pada puluhan instance, termasuk di luar viewport.
- `import * as SiIcons from "react-icons/si"` membawa seluruh pack (~5 MB) ke publik; `import * as LucideIcons` serupa.
- reCAPTCHA & Firebase Analytics dimuat saat load (third-party cookies → Best Practices 77).
- Source map tidak valid / inspector issues; font Google tanpa preload; tidak ada header cache.

## Sesudah optimasi (Fase 1–4)

Metode sama (Lighthouse CLI, build produksi lokal, `/`).

| Metrik | Mobile sebelum → sesudah | Desktop sebelum → sesudah |
|---|---|---|
| Performance | 26 → **90** | 53 → **91** |
| Accessibility | 96 → 97 | 100 → 100 |
| Best Practices | 77 → **100** | 77 → **100** |
| SEO | 100 → 100 | 100 → 100 |
| FCP | 5.0 s → 1.5 s | 0.4 s → 0.3 s |
| LCP | 11.3 s → 1.7 s | 2.8 s → 1.2 s |
| TBT | 51.700 ms → 370 ms | 530 ms → 180 ms |
| CLS | 0.016 → 0.021 | 0.005 → 0.002 |
| Speed Index | 22.1 s → 3.4 s | 7.1 s → 1.4 s |
| Transfer | 6.242 KiB → 479 KiB | 6.153 KiB → 488 KiB |

Bundle: entry `index-*.js` 1.560 kB → ±107 kB; pack ikon 4,9 MB tidak lagi dimuat di halaman publik (hanya fallback lazy).

Penyebab utama perbaikan: animasi canvas/rAF hanya berjalan saat terlihat (ElectricBorder dll), pemecahan chunk + ikon tree-shaken, Firestore Lite + Auth/Analytics dipisah, reCAPTCHA & iframe Drive lazy, font self-host, avatar WebP.

Sisa: `target-size` (a11y mobile 97) pada elemen kecil lain, TBT mobile 370 ms, CLS mobile 0.021 (masih di bawah 0.1).
Catatan: skor di mesin/jaringan Anda bisa berbeda; ukur ulang di PageSpeed Insights setelah deploy (header cache Vercel baru efektif di produksi).

## Setelah redesain (Desember 2026, Lighthouse lokal, build produksi)

| | Mobile | Desktop |
|---|---|---|
| Performance | 93 | 100 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| LCP | 2,2 s | 0,6 s |
| TBT | 170 ms | 0 ms |
| CLS | 0,013 | 0,007 |

Catatan: elemen LCP (judul/paragraf/foto Hero) tidak boleh memakai animasi opacity — sempat membuat LCP mobile 5,5 s.

## V2 (Next.js), Lighthouse lokal akhir Fase 7 (build produksi, termasuk preloader dan efek)
| Halaman | Mobile Perf / A11y / LCP / TBT | Desktop Perf / A11y / LCP |
|---|---|---|
| / | 97 / 100 / 1,7 s / 180 ms (rentang 89–98 antar-run) | 100 / 100 / 0,4 s |
| /projects | 93 / 100 / 2,8 s / 180 ms | 100 / 100 / 0,3 s |
| detail proyek | 96 / 100 / 2,6 s / 80 ms | 99 / 100 / 0,9 s |
| /blog | 100 / 100 / 1,2 s / 80 ms | 100 / 100 / 0,3 s |
| detail artikel | 96 / 100 / 2,7 s / 80 ms | 100 / 100 / 0,7 s |
| /gallery | 95 / 100 / 2,9 s / 70 ms | 100 / 100 / 0,3 s |
| /login | 96 / 100 / 1,2 s / 210 ms | 100 / 100 / 0,3 s |
Best Practices 100 di semua halaman; SEO 100 (kecuali /login = 66 karena sengaja noindex). CLS 0.
JS awal beranda ≈ 202 KB gzip (12 skrip); /admin ≈ 263 KB gzip. Efek (kursor, transisi, magnetik, konfetti, analytics) dimuat setelah idle/interaksi; isi command palette dimuat saat pertama dibuka.

## Fase 8: median 3 run per halaman (build produksi lokal, Lighthouse, seluruh efek aktif)
| Halaman | Mobile Perf (median; 3 run) / TBT median | LCP mobile | Desktop Perf (median; 3 run) | LCP desktop | A11y / BP / SEO |
|---|---|---|---|---|---|
| / | **99** (99, 100, 99) / 71 ms | 1596 ms | **100** (100, 100, 100) | 333 ms | 100 / 100 / 100 |
| /projects | **96** (96, 94, 96) / 63 ms | 2791 ms | **100** (100, 100, 100) | 291 ms | 100 / 100 / 100 |
| detail proyek | **93** (93, 96, 93) / 65 ms | 3109 ms | **87** (87, 86, 98) | 2472 ms | 100 / 100 / 100 |
| /blog | **100** (100, 99, 100) / 63 ms | 1063 ms | **100** (100, 100, 100) | 290 ms | 100 / 100 / 100 |
| /gallery | **86** (94, 86, 82) / 72 ms | 4118 ms | **94** (94, 100, 91) | 291 ms | 100 / 100 / 100 |

CLS 0 di semua halaman.

**TBT beranda (mobile):** baseline sebelum Fase 8 = Perf 100 / 99 / 79 (TBT 76 / 122 / 885 ms). Sesudah = Perf 99 / 100 / 99 (TBT 113 / 60 / 71 ms), median 71 ms. Perubahan: efek mouse tidak dimuat di layar sentuh, efek dipasang bertahap, `SiteEffects` menunggu hingga 5 dtk atau interaksi pertama.

**Catatan variasi:** LCP `/gallery`, `/projects`, dan detail proyek adalah gambar dari CDN pihak ketiga (Unsplash/Cloudinary; transformasi pertama Cloudinary bisa lambat). Waktu unduhnya berubah 1–6 dtk antar-run, sehingga skor halaman itu bergeser 86–98 tanpa perubahan kode. Ukur ulang di URL produksi (CDN hangat).
