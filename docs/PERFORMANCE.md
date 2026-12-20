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
