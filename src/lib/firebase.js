import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore/lite";

// Firestore Lite: cukup untuk getDoc/getDocs/query/CRUD (tanpa listener realtime),
// ukurannya jauh lebih kecil dari SDK penuh.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Analytics dimuat setelah browser idle / interaksi pertama (bukan saat load).
let analyticsStarted = false;
export function initAnalyticsLazy() {
  if (analyticsStarted || typeof window === "undefined") return;
  analyticsStarted = true;
  const run = () => {
    import("firebase/analytics")
      .then(({ getAnalytics, isSupported }) =>
        isSupported().then((ok) => ok && getAnalytics(app)),
      )
      .catch(() => {});
  };
  const events = ["pointerdown", "keydown", "scroll", "touchstart"];
  let done = false;
  const trigger = () => {
    if (done) return;
    done = true;
    events.forEach((e) => window.removeEventListener(e, trigger));
    if ("requestIdleCallback" in window) window.requestIdleCallback(run, { timeout: 4000 });
    else setTimeout(run, 2000);
  };
  events.forEach((e) => window.addEventListener(e, trigger, { once: true, passive: true }));
  // fallback: tanpa interaksi pun, mulai setelah load + idle
  window.addEventListener("load", () => setTimeout(trigger, 5000), { once: true });
}
