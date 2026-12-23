# Rollout dan Rollback: Portfolio V2

## Sebelum rilis (checklist)
1. `npm run lint && npm run typecheck && npm run build` lolos di branch `v2-nextjs`.
2. Vercel > Settings > Environment Variables (Production dan Preview): semua `NEXT_PUBLIC_*` (Firebase, reCAPTCHA, Cloudinary), plus **`ADMIN_EMAILS`** (email admin Anda, agar hanya akun itu yang bisa memicu revalidasi) dan opsional `REVALIDATE_TOKEN` (string acak, untuk panggilan manual). `NEXT_PUBLIC_ENABLE_SEED` jangan diisi.
3. Firebase Console > Authentication > Settings > Authorized domains: tambahkan domain preview Vercel dan domain produksi.
4. Firestore Rules (cek manual, jangan menimpa tanpa tes). Perkiraan yang dibutuhkan V2:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{db}/documents {
       function isAdmin() { return request.auth != null && request.auth.token.email in ['EMAIL_ADMIN_ANDA']; }
       match /{col}/{doc=**} {
         allow read: if col in ['settings','projects','blog','gallery','testimonials','experience','skills','services','certificates'];
         allow write: if isAdmin();
       }
     }
   }
   ```
5. Vercel > Settings > General: Framework Preset = Next.js; hapus Build/Output command lama (Vite: `dist`). Pastikan `vercel.json` hanya memuat konfigurasi minimal.
6. Buka Preview Deployment dari branch dan cek manual:
   - Beranda desktop/HP, menu, Ctrl+K, pemilih aksen, preloader (sekali per sesi), form kontak sampai Formspree.
   - `/projects`, detail proyek, `/blog`, `/gallery`, 404.
   - Login, simpan satu data di admin lalu lihat halaman publik ikut segar (cek log `/api/revalidate`).
   - `/sitemap.xml` (17+ URL) dan `/robots.txt`.
   - Preview link WhatsApp/LinkedIn (cache mereka bisa menyimpan gambar OG lama).
7. Jangan menekan Seed/Reset di data produksi.

## Tambahan setelah audit Fase 8 (lihat docs/AUDIT_V2.md)
- **Variabel baru yang disarankan di Vercel:** `ADMIN_EMAILS` (email admin). Tanpa itu, semua akun Firebase Auth bisa memicu revalidasi. Build mencetak peringatan bila kosong.
- **CSP Report-Only** sudah aktif. Di preview: buka Console di beranda, menu, form kontak (reCAPTCHA), dan `/login` + `/admin` (login nyata, upload Cloudinary). Catat pelanggaran `[Report Only]`, tambahkan domain yang sah ke `CSP` di `next.config.ts`, lalu ganti nama header menjadi `Content-Security-Policy` untuk menegakkan.
- **Firebase Console:** matikan pendaftaran email/password baru (Authentication > Settings > User actions) bila hanya Anda yang memakai admin, dan pastikan Firestore Rules menulis hanya untuk email admin.
- **Preview deployment** otomatis noindex (`VERCEL_ENV != production`).
- **CI** (`.github/workflows/ci.yml`): lint, typecheck, unit test, build, e2e. Build di CI membaca Firestore produksi (baca-saja, publik) karena project ID punya fallback di `lib/firestore-server.ts`.
- **Uji lokal sebelum rilis:** `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`.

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
