"use client";
// Auth hanya diimpor oleh /login dan /admin (chunk terpisah) agar tidak ikut bundle publik.
import { getAuth, type Auth } from "firebase/auth";
import { app } from "./firebase-client";

/**
 * getAuth melempar error bila API key Firebase kosong (mis. build CI tanpa env). Dibungkus supaya prerender
 * `/login` dan `/admin` tidak menggagalkan build; efek yang memakai `auth` baru berjalan di browser.
 */
export const auth: Auth = (() => {
  try {
    return getAuth(app);
  } catch {
    if (typeof window !== "undefined") console.error("Firebase Auth tidak aktif: env NEXT_PUBLIC_FIREBASE_* belum diisi.");
    return null as unknown as Auth;
  }
})();
