"use client";
import { useEffect } from "react";

/**
 * Pasang Firebase Analytics setelah interaksi pertama atau idle panjang (10 dtk), tidak memblokir render.
 * Hanya bila env measurement ID (+ apiKey, appId) tersedia. Tidak aktif di /admin dan /login (di luar route group (site)).
 */
export function AnalyticsInit() {
  useEffect(() => {
    const e = process.env;
    if (!e.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || !e.NEXT_PUBLIC_FIREBASE_API_KEY || !e.NEXT_PUBLIC_FIREBASE_APP_ID) return;
    let done = false;
    const run = () => {
      if (done) return;
      done = true;
      events.forEach((ev) => window.removeEventListener(ev, run));
      import("@/lib/analytics").then((m) => m.startAnalytics());
    };
    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((ev) => window.addEventListener(ev, run, { once: true, passive: true }));
    const timer = window.setTimeout(() => ("requestIdleCallback" in window ? window.requestIdleCallback(run, { timeout: 4000 }) : run()), 10000);
    return () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, run));
    };
  }, []);
  return null;
}
