# Panduan Google Search Console (Bahasa Indonesia)

Domain produksi tunggal: **https://www.abdulkuyummasalik.my.id** (kanonik memakai `www`). Properti Domain `abdulkuyummasalik.my.id` sudah terverifikasi, jadi **tidak perlu tag verifikasi Google** di kode.

Yang bisa dikontrol dari kode sudah dikerjakan (sitemap tanpa duplikat, canonical, JSON-LD, redirect host, OG image). Peringkat tidak bisa dijanjikan; Google butuh hari sampai minggu untuk mengindeks dan memahami entitas nama.

## 0. Urutan sebelum menyentuh Search Console
1. Deploy cabang ini (setelah Anda review dan merge sendiri).
2. Pastikan di Vercel → Project → Settings → **Domains**:
   - `www.abdulkuyummasalik.my.id` = domain utama (Production).
   - `abdulkuyummasalik.my.id` (tanpa www) → **Redirect to** `www.abdulkuyummasalik.my.id` (308/301).
   - Domain lama (`khoyummasalik.vercel.app`, `khoyummasalik.my.id`, `www.khoyummasalik.my.id`, `kmdevworks.my.id` bila masih ditambahkan ke proyek) → **Redirect to** `www.abdulkuyummasalik.my.id`.
   - Redirect di Vercel Domains lebih baik karena terjadi di edge sebelum aplikasi jalan. Aturan di `next.config.ts` (`src/lib/hosts.ts`) hanya jaring pengaman untuk host yang masih mengarah ke proyek ini. Keduanya aman dipakai bersamaan.
   - Domain yang tidak lagi diarahkan ke Vercel (DNS dialihkan ke tempat lain) harus di-301 di penyedia DNS/hosting tempat domain itu sekarang berada. Kode ini tidak bisa mengaturnya.
3. Reset data di `/admin/data` bila belum, lalu kosongkan kolom **SEO bawaan** di `/admin/profil` jika masih berisi judul lama. Kolom kosong = memakai judul/deskripsi dari kode. Sisa seed lama otomatis diabaikan, tetapi teks yang Anda ketik sendiri dihormati.
4. Cek cepat di terminal:
   - `curl -sI https://abdulkuyummasalik.my.id/ | findstr /i "HTTP location"` → harus 301/308 ke `https://www.abdulkuyummasalik.my.id/`.
   - Buka `https://www.abdulkuyummasalik.my.id/sitemap.xml` dan `/robots.txt` di browser.

## 1. Sitemap
1. Search Console → **Sitemap**.
2. Pada daftar "Sitemap terkirim", klik sitemap lama yang berstatus **"Couldn't fetch" / "Tidak dapat mengambil"** → menu ⋮ → **Hapus sitemap**. (Sitemap yang dihapus hanya hilang dari daftar; tidak memengaruhi indeks.)
3. Di "Tambahkan sitemap baru" ketik `sitemap.xml` → **Kirim**. Status harus **Berhasil** dan jumlah halaman yang ditemukan sekitar 20 (1 beranda, 3 halaman daftar, 5 proyek, 5 artikel, 6 galeri; berubah mengikuti data).
4. Bila status "Couldn't fetch" muncul lagi, tunggu 1-2 jam dan coba lagi. Bila tetap, periksa bagian 7 (Firewall) dan buka URL sitemap langsung di jendela penyamaran.

## 2. Pemeriksaan URL dan Minta pengindeksan
Untuk tiap URL berikut: kolom pencarian di atas → tempel URL lengkap (dengan `https://www.`) → tunggu hasil → **Uji URL Live** → bila "URL dapat diindeks", klik **Minta pengindeksan** (kuota harian terbatas, kerjakan bertahap).
- `https://www.abdulkuyummasalik.my.id/` (utama, kerjakan pertama)
- `/projects`, `/blog`, `/gallery`
- Kelima artikel dan kelima proyek (mulai dari yang paling penting: artikel migrasi Maximo dan proyek SEHATI)
- Setelah menambah artikel baru: ulangi hanya untuk URL baru itu.

Jangan meminta pengindeksan untuk host selain `www`. Bila Search Console menjawab "URL ini adalah alias / ada pengalihan", itu benar dan sesuai rencana.

## 3. Laporan Pengindeksan → Halaman
Buka **Pengindeksan → Halaman**. Alasan umum dan tindakannya:
| Alasan | Artinya | Tindakan |
|---|---|---|
| **Ditemukan - saat ini tidak diindeks** | Google tahu URL-nya tetapi belum merayapnya | Normal untuk situs baru. Pastikan ada tautan internal dan sitemap; tunggu 1-3 minggu. Jangan mengirim ulang berulang-ulang. |
| **Dirayapi - saat ini tidak diindeks** | Sudah dirayapi, belum dinilai layak | Perkaya konten halaman itu (artikel lebih dalam, tautan internal), lalu minta pengindeksan sekali. |
| **Dikecualikan oleh tag 'noindex'** | Halaman memang noindex | Wajar untuk `/login`, halaman 404, dan preview deployment. Bila muncul pada halaman publik, itu bug: lapor ke saya. |
| **Halaman dengan pengalihan** | URL itu 301/308 ke URL lain | Wajar untuk host lama dan non-www. Cukup pastikan tujuan akhirnya `https://www.abdulkuyummasalik.my.id/...`. |
| **Halaman alternatif dengan tag kanonis yang tepat** | Google memilih canonical yang sama dengan yang kita tulis | Wajar. |
| **Tidak ditemukan (404)** | URL sudah tidak ada | Untuk URL situs Vite lama, biarkan 404 (Google akan melepasnya) atau buat redirect 301 bila ada padanan. Jangan redirect semuanya ke beranda. |
| **Diblokir oleh robots.txt** | `/admin`, `/login`, `/api/` | Wajar. |
| **Duplikat, Google memilih kanonis berbeda** | Ada dua URL sangat mirip | Periksa kolom "Kanonis yang dipilih Google"; seharusnya selalu `www`. |

## 4. Performa (kueri nama)
**Performa → Hasil pencarian**: filter **Kueri** → "mengandung" `abdul kuyum masalik`, lalu ulangi untuk `khoyum masalik`, `abdul khoyum masalik`, `kuyum masalik`, `ibm maximo bogor`. Perhatikan **Tayangan** (muncul), **Klik**, **CTR**, dan **Posisi rata-rata**. Tab **Halaman** menunjukkan URL mana yang muncul. Target realistis minggu-minggu awal: tayangan untuk nama muncul lebih dulu, klik menyusul.

## 5. Pengalaman Halaman dan Core Web Vitals
**Pengalaman → Pengalaman Halaman** dan **Core Web Vitals**: data lapangan baru muncul setelah cukup kunjungan nyata (±28 hari). "Tidak ada data" itu normal untuk situs baru. Lighthouse lokal terakhir: Performance 100 (mobile dan desktop), SEO 100.

## 6. Peningkatan (data terstruktur)
Menu **Peningkatan** muncul otomatis setelah Google mendeteksi data terstruktur (mis. **Breadcrumb**, **Profil**). Bila ada "Item tidak valid", klik jenisnya → lihat contoh URL → perbaiki lalu **Validasi perbaikan**. Uji manual:
- https://search.google.com/test/rich-results → tempel `https://www.abdulkuyummasalik.my.id/` dan satu artikel.
- https://validator.schema.org → tempel URL yang sama (Person, WebSite, ProfilePage, Organization, BlogPosting, BreadcrumbList).
- Lokal: `node scripts/jsonld-check.mjs https://www.abdulkuyummasalik.my.id / /blog` (hanya membaca).

## 7. Apakah Vercel memblokir Googlebot?
1. Vercel → Project → **Firewall**. Pastikan **Attack Challenge Mode** *mati*. Bila menyala, bot yang tidak menjalankan JavaScript (termasuk Googlebot) bisa mendapat halaman tantangan, sehingga sitemap berstatus "Couldn't fetch".
2. Di tab Firewall → **Rules**/**Bot Management**: tidak boleh ada aturan yang menolak `Googlebot` atau seluruh bot. Verified bots (Googlebot, Bingbot) seharusnya diizinkan.
3. Search Console → **Pengaturan → Statistik perayapan** → lihat tanggapan host: banyak 403/429/5xx = diblokir atau server tidak stabil.
4. **Pemeriksaan URL → Uji URL Live → Lihat halaman yang diuji → Tangkapan layar**: harus tampak situs Anda, bukan halaman tantangan/kosong.
5. `curl -A "Googlebot" -I https://www.abdulkuyummasalik.my.id/sitemap.xml` → harus `200`.
6. Preview deployment Vercel memang `noindex` (robots `Disallow: /`); itu benar dan tidak memengaruhi produksi.

## 8. Properti lama dan redirect
- **Properti lama** (`khoyummasalik.vercel.app`, `kmdevworks.my.id`, dll.): biarkan terdaftar selama beberapa minggu agar bisa memantau Google menemukan redirect. Jangan hapus.
- Pastikan setiap host lama menghasilkan **301/308** ke `https://www.abdulkuyummasalik.my.id/<path sama>`: `curl -sI https://khoyummasalik.vercel.app/blog` → `Location: https://www.abdulkuyummasalik.my.id/blog`.
- **Alat Perubahan Alamat** (Pengaturan → Perubahan alamat) hanya tersedia untuk properti **Domain/Awalan URL tingkat domain** lama yang sudah terverifikasi dan tidak untuk subdomain vercel.app. Bila `khoyummasalik.my.id` terverifikasi sebagai properti, pakai alat itu setelah redirect 301 aktif.
- Jangan meletakkan `noindex` atau `robots.txt` pemblokir di domain lama: Google harus bisa merayapi domain lama untuk melihat 301.
- Bila domain lama sudah tidak punya DNS ke Vercel, minta penyedia domain menambah redirect 301 (URL forwarding permanen) ke domain baru.

## 9. Bing Webmaster Tools
1. https://www.bing.com/webmasters → masuk → **Import dari Google Search Console** (pilih properti). Sitemap ikut terimpor.
2. Alternatif manual: isi env `NEXT_PUBLIC_BING_SITE_VERIFICATION` (nilai dari Bing, tag `msvalidate.01`), deploy, lalu verifikasi.
3. Aktifkan **IndexNow** bila ditawarkan (opsional).

## 10. Cara memeriksa hasil
- `site:abdulkuyummasalik.my.id` di Google → daftar halaman terindeks. Belum semua muncul di minggu pertama.
- Cari `Abdul Kuyum Masalik`, `Khoyum Masalik`, `Abdul Khoyum Masalik`, `Abdul Kuyum Masalik software engineer`, `Abdul Kuyum Masalik IBM Maximo Bogor` di **jendela penyamaran** (hasil tidak dipersonalisasi). Catat posisi situs dan tampilan ringkasannya (judul, deskripsi, sitelink).
- Ekspektasi waktu: halaman yang diminta pengindeksannya biasanya terindeks dalam beberapa hari; pemahaman entitas nama (panel pengetahuan, hasil pertama untuk nama) butuh **mingguan hingga bulanan** dan dibantu profil luar yang konsisten (lihat `docs/SEO_CHECKLIST.md`). Tidak ada jaminan peringkat.

## 11. Rutinitas mingguan (10 menit)
1. **Pengindeksan → Halaman**: lihat angka "Terindeks" vs "Tidak terindeks". *Bertindak bila:* ada jenis alasan baru, atau angka terindeks turun.
2. **Sitemap**: status Berhasil dan jumlah halaman terbaru. *Bertindak bila* "Couldn't fetch" (cek bagian 7).
3. **Performa**: kueri yang mengandung nama Anda, 7 hari terakhir. *Bertindak bila* tayangan nol setelah 4 minggu: periksa canonical dan redirect.
4. **Peningkatan** dan **Pengalaman Halaman**: ada peringatan merah? *Bertindak bila* ada: buka contoh URL dan perbaiki.
5. **Keamanan & Tindakan manual**: harus kosong.
6. Setelah menerbitkan artikel baru: Pemeriksaan URL → Minta pengindeksan untuk URL baru itu saja.
