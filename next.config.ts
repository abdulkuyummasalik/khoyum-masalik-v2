import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { hostRedirects } from "./src/lib/hosts";

// Variabel env lama (VITE_*) dipetakan ke NEXT_PUBLIC_* saat build, supaya file .env
// tidak perlu diubah. Nilai NEXT_PUBLIC_* yang sudah ada (mis. di Vercel) diprioritaskan.
const pick = (name: string) =>
  process.env[`NEXT_PUBLIC_${name}`] ?? process.env[`VITE_${name}`] ?? "";

// CSP dalam mode Report-Only: pelanggaran hanya dicatat di konsol browser (tidak memblokir), sehingga aman untuk
// admin (Firebase Auth) yang belum teruji tanpa login. Setelah preview bersih, ganti nama header menjadi
// "Content-Security-Policy" untuk mulai menegakkan. Lihat docs/AUDIT_V2.md (D1).
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/ https://www.googletagmanager.com https://apis.google.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://res.cloudinary.com https://images.unsplash.com https://picsum.photos https://i.pravatar.cc https://*.google-analytics.com https://www.google.com https://drive.google.com https://lh3.googleusercontent.com",
  "font-src 'self' data:",
  "connect-src 'self' https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firebaseinstallations.googleapis.com https://firebase.googleapis.com https://formspree.io https://api.cloudinary.com https://www.google.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
  "frame-src https://www.google.com https://drive.google.com https://*.firebaseapp.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self' https://formspree.io",
].join("; ");

// Peringatan env penting yang hilang saat build produksi (hanya nama variabel, tidak pernah mencetak nilai).
function warnEnv() {
  const must = ["FIREBASE_API_KEY", "FIREBASE_PROJECT_ID", "FIREBASE_APP_ID"];
  const should = ["FIREBASE_MEASUREMENT_ID", "RECAPTCHA_SITE_KEY", "CLOUDINARY_CLOUD_NAME", "CLOUDINARY_UPLOAD_PRESET"];
  const miss = (l: string[]) => l.filter((n) => !pick(n));
  if (miss(must).length) console.warn(`\n[env] PENTING: variabel hilang (konten dari Firestore tidak akan terbaca): ${miss(must).map((n) => "NEXT_PUBLIC_" + n).join(", ")}`);
  if (miss(should).length) console.warn(`[env] Opsional hilang (fitur terkait nonaktif): ${miss(should).map((n) => "NEXT_PUBLIC_" + n).join(", ")}`);
  if (!process.env.ADMIN_EMAILS) console.warn("[env] ADMIN_EMAILS kosong: /api/revalidate menolak semua permintaan dashboard (fail-closed), jadi situs baru ikut berubah setelah ±5 menit. Isi dengan email admin.");
  if (process.env.NEXT_PUBLIC_ENABLE_DATA_TOOLS === "true") console.warn("[env] NEXT_PUBLIC_ENABLE_DATA_TOOLS=true: halaman /admin/data (reset data) aktif. Jangan dipakai di produksi.");
}

const nextConfig: NextConfig = {
  // Hanya untuk e2e (tests/e2e-sections): build terpisah per skenario data tiruan. Produksi memakai ".next".
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_FIREBASE_API_KEY: pick("FIREBASE_API_KEY"),
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: pick("FIREBASE_AUTH_DOMAIN"),
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: pick("FIREBASE_PROJECT_ID"),
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: pick("FIREBASE_STORAGE_BUCKET"),
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: pick("FIREBASE_MESSAGING_SENDER_ID"),
    NEXT_PUBLIC_FIREBASE_APP_ID: pick("FIREBASE_APP_ID"),
    NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID: pick("FIREBASE_MEASUREMENT_ID"),
    NEXT_PUBLIC_RECAPTCHA_SITE_KEY: pick("RECAPTCHA_SITE_KEY"),
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: pick("CLOUDINARY_CLOUD_NAME"),
    NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: pick("CLOUDINARY_UPLOAD_PRESET"),
  },
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "i.pravatar.cc" },
    ],
  },
  // Host lama/alternatif → host kanonik (301/308 permanen, path dan query dipertahankan). Lihat docs/SEARCH_CONSOLE.md.
  async redirects() {
    return hostRedirects();
  },
  async headers() {
    const security = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Strict-Transport-Security", value: "max-age=31536000" },
      { key: "Content-Security-Policy-Report-Only", value: CSP },
    ];
    return [
      { source: "/:path*", headers: security },
      {
        source: "/:all*(png|jpg|jpeg|webp|avif|svg|ico|gif)",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD) warnEnv();
  return nextConfig;
}
