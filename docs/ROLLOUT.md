# Rollout dan Rollback: Portfolio V2

## Sebelum rilis (checklist)
1. `npm run lint && npm run typecheck && npm run build` lolos di branch `v2-nextjs`.
2. Vercel > Settings > Environment Variables (Production dan Preview): semua `NEXT_PUBLIC_*` (Firebase, reCAPTCHA, Cloudinary), plus **`ADMIN_EMAILS`** (email admin Anda, agar hanya akun itu yang bisa memicu revalidasi) dan opsional `REVALIDATE_TOKEN` (string acak, untuk panggilan manual). `NEXT_PUBLIC_ENABLE_DATA_TOOLS` jangan diisi di produksi (halaman reset data).
3. Firebase Console > Authentication > Settings > Authorized domains: tambahkan domain preview Vercel dan domain produksi.
4. Firestore Rules (cek manual, jangan menimpa tanpa tes). Usulan untuk struktur Fase 9 (koleksi baru `skills` per dokumen dan `settings/sections` ikut tercakup; `about` dibaca situs):
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{db}/documents {
       function isAdmin() {
         return request.auth != null
           && request.auth.token.email_verified == true
           && request.auth.token.email in ['EMAIL_ADMIN_ANDA'];
       }
       // Konten publik: siapa pun boleh membaca (situs publik membaca lewat REST tanpa login).
       match /{col}/{doc} {
         allow read: if col in ['settings','about','projects','blog','gallery','testimonials','experience','skills','services','certificates'];
         // Tulis (create/update/delete, termasuk hapus massal saat reset) hanya admin.
         allow write: if isAdmin() && col in ['settings','about','projects','blog','gallery','testimonials','experience','skills','services','certificates'];
       }
     }
   }
   ```
   Catatan: `settings/sections` dan `settings/landing` berada di koleksi `settings`, jadi sudah tercakup. Bila akun admin belum terverifikasi emailnya, hapus baris `email_verified` (atau verifikasi akun dulu). Aturan ini **tidak** diubah otomatis; tempel manual di Firebase Console > Firestore > Rules, uji di Rules Playground, baru Publish.
5. Vercel > Settings > General: Framework Preset = Next.js; hapus Build/Output command lama (Vite: `dist`). Pastikan `vercel.json` hanya memuat konfigurasi minimal.
6. Buka Preview Deployment dari branch dan cek manual:
   - Beranda desktop/HP, menu, Ctrl+K, pemilih aksen, preloader (sekali per sesi), form kontak sampai Formspree.
   - `/projects`, detail proyek, `/blog`, `/gallery`, 404.
   - Login, simpan satu data di admin lalu lihat halaman publik ikut segar (cek log `/api/revalidate`).
   - `/sitemap.xml` (17+ URL) dan `/robots.txt`.
   - Preview link WhatsApp/LinkedIn (cache mereka bisa menyimpan gambar OG lama).
7. Jangan menekan Reset di data produksi (halaman `/admin/data` tidak ada kecuali `NEXT_PUBLIC_ENABLE_DATA_TOOLS=true`).

## Mulai dari nol (fresh start) setelah Fase 9
Struktur data berubah (mis. `skills` kini satu dokumen per skill, ada `settings/sections`, `published`, `order`). Data lama tidak penting, jadi cara paling mudah: reset sekali dari browser. **Lakukan di lokal atau di Preview yang memakai Firestore yang boleh dihapus; ini menghapus dokumen sungguhan.**
1. Pastikan aturan Firestore di atas sudah dipublikasikan dan email Anda ada di `isAdmin()`.
2. `.env` lokal berisi `NEXT_PUBLIC_ENABLE_DATA_TOOLS=true` dan `ADMIN_EMAILS=email-anda` (tanpa itu situs hanya segar sendiri dalam ±5 menit). Jalankan `npm run dev`.
3. Buka `/login`, masuk, buka `/admin/data`.
4. Tekan **Reset semua & isi ulang dari data proyek**, baca jumlah dokumen yang dihapus/ditulis, ketik `RESET SEMUA`, konfirmasi. Tunggu semua koleksi berstatus berhasil (bila ada yang gagal, aman diulang: ID deterministik).
5. Cek `/admin` (jumlah konten, checklist), lalu `/` di tab lain: semua section tampil sesuai `/admin/sections`.
6. Lengkapi yang belum ada data bawaan: sertifikat (kosong), CV dan foto di `/admin/profil`, tahun/hasil proyek bila perlu. Gambar contoh yang tautannya sudah mati dikosongkan otomatis (galeri/blog memakai fallback sampai Anda mengunggah gambar).
7. Uji sinkron: matikan satu section di `/admin/sections`, simpan; muncul toast "Tersimpan, situs diperbarui" dan beranda/menu/Ctrl+K ikut berubah.
8. Matikan lagi alat reset: hapus `NEXT_PUBLIC_ENABLE_DATA_TOOLS` dari `.env` (dan pastikan tidak ada di Vercel).

## Tambahan setelah audit Fase 8 (lihat docs/AUDIT_V2.md)
- **Variabel wajib di Vercel:** `ADMIN_EMAILS` (email admin). Sejak Fase 9 `/api/revalidate` fail-closed: bila kosong semua permintaan dashboard ditolak (situs baru ikut berubah ±5 menit) dan dashboard menampilkan peringatan. Build mencetak peringatan bila kosong.
- **CSP Report-Only** sudah aktif. Di preview: buka Console di beranda, menu, form kontak (reCAPTCHA), dan `/login` + `/admin` (login nyata, upload Cloudinary). Catat pelanggaran `[Report Only]`, tambahkan domain yang sah ke `CSP` di `next.config.ts`, lalu ganti nama header menjadi `Content-Security-Policy` untuk menegakkan.
- **Firebase Console:** matikan pendaftaran email/password baru (Authentication > Settings > User actions) bila hanya Anda yang memakai admin, dan pastikan Firestore Rules menulis hanya untuk email admin.
- **Preview deployment** otomatis noindex (`VERCEL_ENV != production`).
- **CI** (`.github/workflows/ci.yml`): lint, typecheck, unit test, build, e2e. Build di CI membaca Firestore produksi (baca-saja, publik) karena project ID punya fallback di `lib/firestore-server.ts`.
- **Uji lokal sebelum rilis:** `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e && npm run test:e2e:sections`.

## Rilis
1. Buat Pull Request `v2-nextjs` → `main` (jangan squash bila ingin riwayat utuh). Tunggu CI hijau.
2. Merge. Vercel otomatis deploy Production. Pantau build log.
3. Setelah live: Lighthouse di URL produksi, cek Console, cek `/sitemap.xml`, kirim ulang sitemap di Google Search Console.
4. Isi `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` bila ingin Analytics, lalu redeploy.

## Rollback
- **Cepat (disarankan):** Vercel > Deployments > pilih deployment Production sebelum merge > "Promote to Production" (atau "Instant Rollback"). Tanpa perubahan kode, efektif dalam hitungan detik.
- **Lewat git:** `git revert -m 1 <merge-commit>` di `main` lalu push; Vercel membangun ulang versi lama (Vite).
- **Catatan:** V2 tidak mengubah data Firestore, jadi rollback kode aman. Field baru (`year`, `challenge`, dll.) bersifat opsional dan diabaikan oleh versi lama.
- Bila revalidasi bermasalah: admin tetap bisa menyimpan; halaman publik segar sendiri dalam ≤ 5 menit lewat ISR.
