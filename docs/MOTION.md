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

---

# Fase 12: parallax berlapis, preloader valid, transisi halaman besar

## 1. Parallax berlapis ("exploded layers")

Komposisi awal rapat; saat scroll tiap lapisan terpisah ke arah/kecepatan berbeda. **Satu timeline ScrollTrigger (scrub 0,6) per section**
(`layered()` di `lib/motion-effects.ts`), bukan banyak trigger terpisah.

| Komponen / fungsi | Peran |
|---|---|
| `<ParallaxLayer depth x rotate scale fade lite decor>` (`components/motion/ParallaxLayer.tsx`) | Satu lapisan (server component, hanya menulis atribut data-*). `decor` = aria-hidden + pointer-events none. |
| `layerAttrs({...})` (`lib/layer-attrs.ts`) | Atribut yang sama untuk elemen yang sudah ada (tanpa pembungkus). |
| `data-m="layers"` pada section, `data-m="hero"` pada hero | Penanda host timeline. |
| `LAYERS` di `lib/motion.ts` | **Satu tempat intensitas.** `intensity` (0 = semua diam, 1 = bawaan), `hero`, `section`, `x`, `lite`, `scrub`. |

Atribut lapisan: `data-depth` (sumbu y, -1..1; **>0 tertinggal/di belakang, <0 lebih cepat/di depan**), `data-x` (-1..1), `data-rot` (derajat),
`data-scale` (selisih skala), `data-fade` (0..1; hero memudar keluar, section memudar masuk), `data-lite` (ikut di HP).
Hero bergerak dari posisi rapat (progress 0) ke terpisah; section lain bergerak simetris di sekitar posisi aslinya.

**Daftar lapisan**

| Section | Lapisan (depth) |
|---|---|
| Hero | glow (+.25, scale +.5) · KHOYUM (-.38, melebar) · portrait (+.12, scale +.08) · MASALIK (+.34) · blok teks kiri (x -.7, fade) · blok teks kanan + CTA (x +.7, fade) · marquee (-.12) · label melayang "(01) Bogor", "IBM Maximo", "UAT / SIT", "Full-stack" (rotasi ±7-12°) · cincin, titik, garis, kotak dekoratif |
| Tentang | cincin (+.6) · garis · pernyataan (+.1) · teks cerita (+.22) · tiga angka (-.18, -.3, -.42, melayang ke atas) |
| Keahlian | dua cincin · marquee atas (-.14) · marquee bawah (+.14) · empat kolom skill (+.06 .. +.34) |
| Karya | cincin (-.5) · judul raksasa (+.32, naik lebih lambat dari daftar baris) |
| Pengalaman | cincin · judul (+.25) · tombol CV (-.25) · logo tiap baris (-.12) |
| Layanan, Galeri, Tulisan, Sertifikat | cincin dekoratif · judul raksasa (+.28). Daftar kartu Layanan sengaja TIDAK digeser (sticky-stack) |
| Testimoni | tanda kutip raksasa (-.55, rotasi) · judul (+.28) |
| Kontak | cincin (+.5) · judul (+.18) · lingkaran "Hubungi saya" (-.4, rotasi 10°) |

**HP / sentuh (mesin ringan, tanpa GSAP/Lenis):** hanya elemen `data-lite` (2-3 per section), hanya sumbu y, pergeseran kecil
(`LAYERS.lite`), tanpa rotasi/skala/fade; will-change hanya selama bergerak. **Reduced-motion:** mesin tidak dimuat, semua lapisan diam.
Elemen dekoratif: aria-hidden, tidak menangkap pointer, absolut di dalam section ber-`overflow-clip`/`hidden` (tanpa CLS dan tanpa scroll horizontal).

**Mengubah intensitas:** edit `LAYERS` di `lib/motion.ts` (mis. `intensity: 0.6`). **Mematikan:** `intensity: 0` (semua), hapus
`data-m="layers"` dari satu section, atau hapus atribut `data-layer` dari satu elemen.

## 2. Preloader dengan progres nyata

Angka 0-100 = jumlah bobot tugas yang **benar-benar selesai** (`lib/preload-progress.ts`, diuji unit):

| Tugas | Bobot | Selesai bila |
|---|---|---|
| `fonts` | 25 | `document.fonts.ready` (diperiksa dua kali, satu frame di antaranya) |
| `image` | 20 | gambar portrait hero `img.decode()` |
| `load` | 15 | `window load` |
| `motion` | 25 | mesin efek siap (MotionRoot menandai `html[data-motion-ready]` + event `km:motion-ready`; GSAP/Lenis dimuat segera saat preloader tampil) |
| `data` | 15 | konten pertama dari server ada di DOM dan tergambar (2 frame setelah hidrasi) |

Angka tampilan mengikuti progres nyata dengan interpolasi halus, **tidak pernah mundur**, tidak lebih cepat dari **minimum 1,4 dtk**, dan hanya mencapai 100 bila
semua tugas selesai; **maksimum 4 dtk** memaksa lanjut (peringatan konsol hanya di dev). Koneksi cepat: ≤ minimum + 300 ms. Label mono mengikuti tugas yang berjalan
(Memuat font / Menyiapkan gambar / Menyiapkan efek / Hampir siap), nama "ABDUL KUYUM MASALIK" menyusun diri, garis progres tipis; empat panel membuka bergantian lalu koreografi hero
dimulai 160 ms kemudian (tanpa celah). Tampil **sekali per sesi** dan **hanya bila halaman pertama yang dibuka adalah beranda** (skrip inline di `<head>`; mendarat di
`/projects` dst. menandai sesi sebagai sudah melihatnya). a11y: `role="status"`, `aria-live="polite"`, hanya milestone "Memuat 0% / 50% / 100%" yang diumumkan; stage keluar dengan
translate + visibility (bukan opacity) supaya audit kontras tidak menangkap teks setengah transparan. Fallback: animasi CSS `km-preload-failsafe` menyembunyikan overlay setelah 5,6 dtk bila JS gagal;
tanpa JS overlay tidak pernah dipasang. Konfigurasi: `PRELOAD` di `lib/motion.ts`. Mematikan: hapus `<Preloader />` dari `app/(site)/layout.tsx`.

## 3. Transisi halaman besar

`components/effects/PageTransition.tsx`: 5 kolom × 3 lapisan warna (signal → paper → ink) menutup layar bergelombang (±400 ms); di tengah tampil nama halaman tujuan
(Anton raksasa, mask naik masuk dan keluar), "Abdul Kuyum Masalik" serif italic + "02 / Proyek", dan cincin signal yang berdenyut sebagai animasi idle; lalu panel membuka (±400 ms).
Total ≤ ±1 dtk. Halaman tujuan di-prefetch saat klik dan dimuat **paralel** (navigasi dimulai di ±62% fase tutup); panel membuka setelah tutup + tahan (80 ms) **dan** halaman siap; bila halaman lambat
overlay menunggu dan dibuka paksa setelah 2,5 dtk. Judul tujuan: `data-pt-title` pada tautan (judul proyek/artikel/galeri) → bila tidak ada, diturunkan dari slug; dipotong rapi (`lib/page-titles.ts`).

- Back/forward: penyingkapan singkat tanpa teks (scroll restoration tetap oleh Next). Klik ganda diabaikan. Hash di halaman yang sama, tautan modifier/_blank/eksternal, `/admin`, `/login`, `/api` tidak memicu transisi.
- Reduced-motion: fade 150 ms tanpa teks. Aksesibilitas: overlay aria-hidden; setelah navigasi fokus dipindah ke h1 (tanpa menggulir); judul dokumen dari metadata Next; kursor kustom disembunyikan selama transisi.
- SEO/prefetch tidak berubah (konten tetap server-rendered; transisi hanya overlay). Konfigurasi: `PT` di `lib/motion.ts`. Mematikan: hapus `<PageTransition />` dari `LateEffects.tsx`.

## Uji Fase 12

`tests/e2e/motion-v2.spec.ts` (21 tes, baca-saja) dan `tests/unit/preload-progress.test.ts` (13 tes): progres monoton, 100 hanya di akhir, minimum/maksimum, sekali per sesi, dibuka langsung ke `/projects`,
fallback JS gagal/mati, reduced-motion, judul tujuan, durasi transisi, back/forward, klik ganda, anchor, lapisan hero terpisah saat scroll, tanpa scroll horizontal di 390/768/1440/1920, HP hanya sumbu y.

---

# Fase 13: efek premium

Semua efek: transform/opacity saja (clip-path hanya untuk tick kecil), mati/diganti statis saat reduced-motion, tanpa library baru.

| # | Efek | Cara kerja | Mematikan |
|---|---|---|---|
| 1 | **Transisi bersama** kartu → sampul detail | `PageTransition.tsx`: klik tautan yang membungkus `[data-vt]` (ParallaxImage `vt="card"`, atau tile galeri) → `document.startViewTransition`; bingkai kartu diberi `view-transition-name: vt-cover` saat klik, sampul detail (`vt="cover"` → kelas `.vt-cover`) memakai nama yang sama. Halaman tujuan dimuat paralel (`router.push` di dalam callback), snapshot baru dilepas begitu pathname berubah (setTimeout, bukan rAF: rendering ditangguhkan selama callback). CSS di `globals.css` (`::view-transition-*`). **Tanpa dukungan browser atau reduced-motion → transisi panel Fase 12.** Fokus pindah ke h1 setelah selesai. | hapus `data-vt`/`vt` dari kartu |
| 2 | **Kursor kontekstual** | `Cursor.tsx` (sudah ada): label "LIHAT" (proyek/galeri), "BUKA" (artikel/Kontak), "SALIN" (email), **"GESER"** (slider testimoni, `data-cursor`; slider kini bisa digeser mouse/sentuh) dan cincin membesar di atas elemen interaktif. `Magnetic.tsx`: **semua CTA** (`data-magnetic`: hero, "Lihat semua…", CV, Kirim pesan, sertifikat). Hanya `pointer: fine`. | hapus `data-cursor` / `data-magnetic` |
| 3 | **Hero mengikuti kursor** | binder `hero` (`motion-effects.ts`): glow bergerak lewat `xPercent/yPercent` (terpisah dari y/scale timeline scroll), KHOYUM ±16 px dan MASALIK ±26 px berlawanan arah kursor (`quickTo`, lerp). Hanya mouse, berhenti setelah hero keluar layar. | hapus blok kursor di binder `hero` |
| 4 | **Kartu proyek tilt + kilau** | `CardTilt.tsx` (dimuat via PointerEffects): satu pendengar terdelegasi, ±4°, variabel CSS `--rx/--ry/--sx/--sy`; kilau `.km-shine` bergerak lewat transform. Atribut `data-tilt` (kartu `/projects`). Rata kembali saat kursor pergi atau diklik. | hapus `data-tilt` |
| 5 | **Judul terurai per huruf** | `SplitHeading` membungkus tiap huruf `.ch` (aria-label menjaga nama aksesibel); binder `chars` (full saja, dipasang setelah input pertama): satu timeline scrub, huruf naik dari topeng kata saat masuk dan terurai (naik, miring, memudar ke 0,22) saat keluar, stagger halus. Judul di footer hanya masuk. Mode lite memakai reveal kata CSS lama. | `LAYERS.intensity: 0` atau hapus `data-m="chars"` |
| 6 | **Latar melebur** | `.m-flow` di `globals.css`: tiap section mendapat `::before` (gradien dari warna section sebelumnya ke warna sendiri, tinggi 72-120 px, z-index -1 sehingga kontras teks tetap). Pasangan ditentukan dari kelas `bg-ink/paper/signal`, jadi benar walau urutan section diubah di CMS. Menggantikan sudut membulat + overlap Fase 11. | hapus aturan `::before` di blok "Latar antar-section melebur" |
| 7 | **Mikro-interaksi** | `Button`: teks bergulir saat hover (`.km-roll`, salinan lewat `::after` + `data-label` ber-alt kosong sehingga tidak terbaca dua kali), panah bergeser (`.km-arrow`). Email disalin: lencana "Disalin" dengan centang (`.km-copied`, tick via clip-path) + confetti kecil dari tombol (`lib/confetti.ts`, kini berparameter x/y/count/power; lazy). Confetti juga saat pesan terkirim. Reduced-motion: lencana statis, tanpa confetti. | hapus kelas di blok "Tombol" |

Pengujian: `tests/e2e/motion-v3.spec.ts` (13 tes).
