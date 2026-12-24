# Animasi & parallax (Fase 11)

Semua efek hanya untuk situs publik (`src/app/(site)`). `/admin` dan `/login` tidak memuat mesin gerak.

## Prinsip
- **Keadaan dasar CSS = keadaan akhir yang rapi.** JS hanya "mempersenjatai" elemen yang berada di bawah lipatan. Tanpa JS, saat reduced-motion, atau bila skrip gagal, semua konten terlihat dan layout tidak bergeser.
- **Hanya `transform` dan `opacity`.** `clip-path` hanya dipakai pada reveal gambar sekali jalan (dihapus setelah selesai). `will-change` dipasang saat animasi aktif dan dilepas sesudahnya.
- **Satu loop.** Lenis digerakkan oleh `gsap.ticker` (`autoRaf` mati) dan memanggil `ScrollTrigger.update`. Tidak ada `requestAnimationFrame` lain untuk scroll. Loop dijeda saat tab tersembunyi.
- **Dibersihkan total.** Setiap pergantian halaman: `gsap.context.revert()` (semua tween + ScrollTrigger), pelepasan listener, penghapusan penanda `data-mb`. `ScrollTrigger.refresh()` dipanggil setelah font siap, setelah `load`, dan setelah node baru terikat (ditunda 140 ms).
- **Satu sumber easing/durasi:** `src/lib/motion.ts` (`EASE`, `DUR`, `STAGGER`). CSS memakai `--m-ease` / `--m-dur`; transisi Tailwind memakai bawaan 300 ms + easing yang sama (di `@theme`).

## Tiga tingkat gerak (`motionMode()` di `src/lib/motion.ts`)
| Tingkat | Kondisi | Yang aktif |
|---|---|---|
| `off` | `prefers-reduced-motion: reduce` | Tidak ada. Mesin tidak dimuat, preloader dan transisi halaman mati, konten statis penuh. |
| `lite` | layar sentuh (`pointer: coarse`) atau lebar < 768 px | Koreografi masuk hero (CSS murni, tanpa huruf per huruf), reveal daftar dan gambar sekali jalan, kata pernyataan terisi mengikuti scroll, garis timeline, count-up, "naik" Kontak. **Tanpa** GSAP, Lenis, pin/sticky-stack, parallax, tilt, skew. Memakai mesin vanilla kecil (`lib/motion-lite.ts`: IntersectionObserver + WAAPI + satu listener scroll). Scroll memakai scroll native. |
| `full` | pointer halus + hover + lebar ≥ 768 px | Semua efek di bawah. |

Hook React: `useMotionMode()`, `useReducedMotion()`, `useIsDesktop()` di `src/lib/use-motion.ts`.

## Daftar efek
| Efek | Tempat | Tingkat | Cara kerja |
|---|---|---|---|
| Lenis + GSAP satu loop | seluruh situs publik | full | `components/motion/MotionRoot.tsx`. `lerp 0.09`, `smoothWheel`, `syncTouch` mati. Berhenti saat menu / command palette terbuka (`stopScroll`/`startScroll` di `lib/scroll.ts`). |
| Anchor & "Kembali ke atas" | Navbar, menu, palette, TOC artikel | semua | `scrollToId` / `scrollTop` di `lib/scroll.ts`: `lenis.scrollTo` (offset navbar 72 px, expo-out 1,3 dtk); tanpa Lenis memakai `scrollIntoView` (`auto` bila reduced-motion). |
| Parallax hero berlapis | Hero | full | Lapisan `glow`, `back`, `mid` (+ scale 1.06), `front`, `copy`, `marquee` bergerak dengan kecepatan berbeda (`scrub`). Nilai relatif tinggi viewport. |
| Tilt portrait | Hero | full | ±3° (Y) / ±2° (X) mengikuti kursor, lerp 0,9 dtk (`quickTo`), hanya `pointerType=mouse`, berhenti setelah hero keluar layar. |
| Koreografi masuk hero | Hero | semua mode | **CSS murni**, tanpa JS animasi. Hanya saat preloader tampil (kunjungan pertama sesi). Keadaan awal tersembunyi berlaku selama `html[data-preload="1"]:not([data-hero-in])`; saat tirai terbuka, Preloader memasang `html[data-hero-in]` dan CSS memutar urutan: nama, portrait fade + scale, teks pinggang, marquee terakhir. Huruf per huruf (`.m-ch`) dan glow hanya di desktop (pointer halus, ≥ 768 px): di HP keduanya menaikkan TBT. Failsafe `m-hold` melepas keadaan awal setelah 4,2 dtk. Tidak menunda LCP karena keadaan awal dipasang di balik overlay. |
| Parallax gambar | kartu proyek, tile galeri, sampul detail, gambar studi kasus, tulisan | full | Gambar 14% lebih tinggi dari bingkai (`.m-pimg-inner`), `yPercent` −6 → +6 saat bingkai melewati viewport. Bingkai berrasio tetap, jadi tanpa layout shift. |
| Reveal gambar | idem | full + lite | `clip-path` dari bawah sekali jalan; hanya untuk bingkai di bawah lipatan. |
| Pratinjau hover proyek | daftar proyek beranda | desktop hover | Gambar pratinjau (dibesarkan 14%) bergeser berlawanan arah dengan posisi kursor. |
| Pernyataan terisi per kata | Tentang | full + lite | `SplitHeading scrub` → `data-m="words"`; opacity 0,16 → 1 dengan stagger, `scrub`. |
| Count-up | Tentang | full + lite | `CountUp`, easing expo-out dari `lib/motion.ts`. |
| Kartu layanan menumpuk | Layanan | full | CSS `.m-stack` (sticky, hanya di media desktop tanpa reduced-motion) + GSAP: kartu di bawahnya `scale 0.94` dan overlay `[data-m-dim]` opacity → 0,55. Di HP: daftar biasa dengan reveal berurutan. |
| Timeline pengalaman | Pengalaman | full + lite | Garis `[data-m-line]` tergambar (`scaleY`) mengikuti scroll; baris `[data-m-row]` menyala (`data-lit`: cincin signal pada logo) dan logo masuk dengan scale. |
| Marquee miring | Keahlian | full | `VelocityMarquee skew drift`: skew ±6° mengikuti kecepatan scroll lalu kembali halus; `drift` menggeser horizontal tipis sesuai posisi section. |
| Isi Kontak naik | Kontak | full + lite | `data-m="rise"`: `y` 90 → 0 (40 di HP) mengikuti scroll. **Disederhanakan dari efek tirai (sticky)**: sticky membuat posisi anchor `#kontak` tidak stabil dan footer lebih tinggi dari viewport. |
| Peralihan antar-section | beranda | semua | `.m-flow` (di `globals.css`): tepi atas section memakai sudut membulat + overlap tipis (−2/−3 rem) sehingga warna ink/paper/signal mengalir. Tanpa perubahan warna latar → kontras teks tetap. Hero dan section pertama setelahnya dikecualikan (marquee tidak tertutup). |
| Hover seragam | tombol, baris, kartu | semua | 300 ms, easing `--m-ease` (zoom gambar kartu 350 ms). |

## Atribut data-* dan komponen
| Atribut / komponen | Arti |
|---|---|
| `data-m="hero"` | Pada `<section id="beranda">`. Mengikat parallax, tilt, koreografi. |
| `data-m-layer="glow|back|mid|front|copy|marquee"` | Lapisan parallax hero. |
| `data-m-ch` | Satu huruf nama (komponen `Chars` di `Hero.tsx`), dianimasikan saat masuk. |
| `data-m-in="portrait|copy"` | Elemen yang ikut koreografi masuk. |
| `data-m-tilt` | Elemen yang di-tilt (portrait). |
| `data-m="pimg"` | Bingkai gambar berparalaks. Atur `data-m-parallax="off"` / `data-m-reveal="off"` untuk mematikan sebagian. Dibuat oleh `components/motion/ParallaxImage.tsx` (props `parallax`, `reveal`, `overlay`). |
| `.m-pimg-inner` | Lapisan gambar yang bergeser di dalam bingkai. |
| `data-m="words"` + `data-w` | Pernyataan terisi per kata (`SplitHeading scrub`). |
| `data-m="reveal"` + `data-m-item` | Daftar dengan reveal berurutan (batch). |
| `data-m="stack"` + `data-m-dim` | Tumpukan kartu layanan (`li` memakai `--i` untuk offset sticky). |
| `data-m="timeline"` + `data-m-line` / `data-m-row` / `data-m-logo` | Timeline pengalaman. |
| `data-m="rise"` | Blok yang naik saat section masuk (Kontak). |
| `data-mb` | Penanda "sudah terikat" (diatur mesin, jangan diubah). |

Menambah efek baru: tulis fungsi `Binder` di `src/lib/motion-effects.ts`, daftarkan di `BINDERS`, lalu tandai elemen dengan `data-m="..."`. Node yang muncul belakangan (section streaming, daftar terfilter) otomatis terikat lewat `MutationObserver`.

## Cara mematikan
- **Semua gerak:** hapus `<MotionRoot />` di `src/app/(site)/layout.tsx` (konten tetap statis penuh). Preloader dan transisi halaman terpisah: `<Preloader />` di layout yang sama dan `PageTransition` di `components/effects/LateEffects.tsx`.
- **Satu efek:** hapus atribut `data-m` terkait (atau hapus entri di `BINDERS`). Gambar: `<ParallaxImage parallax={false} reveal={false}>`.
- **Tumpukan layanan:** hapus kelas `m-stack` di `Layanan.tsx` (kembali ke grid).
- **Peralihan antar-section:** hapus kelas `m-flow` di `app/(site)/page.tsx`.
- **Skew marquee:** hapus prop `skew`/`drift` di `Keahlian.tsx`.
- **Pengguna:** `prefers-reduced-motion: reduce` mematikan semuanya secara otomatis.

## Uji
- Unit: `npm test`. E2E: `npx playwright test tests/e2e/motion.spec.ts` (reduced-motion statis, tanpa error konsol, tanpa scroll horizontal di 390/768/1440, konten akhirnya terlihat semua, anchor dan tombol back benar).
- Lighthouse (median 3 run) sebelum/sesudah dicantumkan di laporan Fase 11.

## Daftar cek manual (rasakan di perangkat nyata)
1. Desktop: scroll dengan roda mouse dan trackpad. Terasa halus, tanpa patah atau "melayang" terlalu lama?
2. Hero: parallax berlapis dan tilt portrait halus, tidak mengganggu membaca nama.
3. Layanan: kartu menumpuk satu per satu, tidak ada loncatan; tautan di kartu masih bisa diklik.
4. Klik menu → Kontak/Tentang dari posisi jauh: mendarat pas di bawah navbar.
5. Tombol back dari detail proyek ke beranda: posisi scroll kembali, tidak ada elemen yang menghilang.
6. HP sungguhan (Android dan iOS): tidak ada scroll horizontal, tidak ada pin, scroll tetap natif dan halus, tidak ada layout yang bergeser saat gambar muncul.
7. Aktifkan "Kurangi gerakan" di sistem: situs statis tapi rapi.

## Catatan implementasi

- **Efek peredup diaktifkan setelah input pertama** (`lib/motion-input.ts`, `onFirstInput`): kata pernyataan (opacity 0,16) dan baris timeline (opacity 0,38) baru diredupkan setelah pengguna scroll/menyentuh/menekan tombol. Sebelum itu konten penuh dan kontras teks aman (audit warna Lighthouse/axe menghitung opacity).
- **Anchor**: `scrollToId` memberi Lenis target numerik (posisi − `NAV_OFFSET` 72 px), bukan elemen, supaya Lenis tidak menambah `scroll-padding-top`.
- **Nilai Lighthouse bervariasi** di mesin yang sedang sibuk (beranda mobile bisa melonjak ke TBT 300+ ms pada satu sesi pengukuran); ulangi bila ada lonjakan tunggal dan bandingkan dengan baseline di mesin yang sama.
