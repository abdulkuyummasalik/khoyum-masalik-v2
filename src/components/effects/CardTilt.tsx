"use client";
import { useEffect } from "react";

/**
 * Tilt 3D tipis + kilau yang mengikuti kursor untuk elemen ber-atribut `data-tilt` (kartu proyek). Hanya mouse/trackpad
 * (dimuat lewat PointerEffects di perangkat pointer halus, bukan reduced-motion). Satu pendengar terdelegasi; rotasi dan posisi
 * kilau lewat variabel CSS (--rx, --ry, --sx, --sy) sehingga yang berubah hanya transform. Maksimal ±4°.
 */
export function CardTilt() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine) and (hover: hover)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const MAX = 4;
    let cur: HTMLElement | null = null;
    let raf = 0;
    let px = 0;
    let py = 0;

    const reset = (el: HTMLElement | null) => {
      if (!el) return;
      el.removeAttribute("data-tilt-on");
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
    };
    const apply = () => {
      raf = 0;
      if (!cur) return;
      const r = cur.getBoundingClientRect();
      const nx = (px - r.left) / r.width;
      const ny = (py - r.top) / r.height;
      cur.style.setProperty("--ry", `${((nx - 0.5) * 2 * MAX).toFixed(2)}deg`);
      cur.style.setProperty("--rx", `${(-(ny - 0.5) * 2 * MAX).toFixed(2)}deg`);
      const shine = cur.querySelector<HTMLElement>(".km-shine");
      const host = shine?.parentElement;
      if (shine && host) {
        const h = host.getBoundingClientRect();
        shine.style.setProperty("--sx", `${(px - h.left).toFixed(1)}px`);
        shine.style.setProperty("--sy", `${(py - h.top).toFixed(1)}px`);
      }
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-tilt]") ?? null;
      if (el !== cur) {
        reset(cur);
        cur = el;
        cur?.setAttribute("data-tilt-on", "");
      }
      if (!cur) return;
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const leave = () => {
      reset(cur);
      cur = null;
    };
    // Klik: kartu kembali rata sebelum transisi bersama mengambil snapshot.
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerdown", leave, true);
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerdown", leave, true);
      document.documentElement.removeEventListener("mouseleave", leave);
      reset(cur);
    };
  }, []);
  return null;
}
