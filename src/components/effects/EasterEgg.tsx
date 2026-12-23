"use client";
import { useEffect } from "react";

/** Mengetik "km" (di luar kolom input) memicu confetti kecil. Mati saat reduced-motion; confetti dimuat lazy. */
export function EasterEgg() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let buf = "";
    let last = 0;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.ctrlKey || e.metaKey || e.altKey || t?.closest?.("input,textarea,select,[contenteditable=true],[role=combobox]")) return;
      const now = Date.now();
      buf = now - last > 1200 ? e.key.toLowerCase() : (buf + e.key.toLowerCase()).slice(-2);
      last = now;
      if (buf === "km") {
        buf = "";
        import("@/lib/confetti").then((m) => m.burst());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return null;
}
