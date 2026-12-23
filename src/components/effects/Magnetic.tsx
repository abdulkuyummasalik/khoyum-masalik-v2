"use client";
import { useEffect } from "react";

/** Tombol magnetik (±8px): elemen ber-atribut data-magnetic tertarik ke kursor saat kursor dekat. Hanya transform. */
export function Magnetic() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine) and (hover: hover)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const PULL = 8, REACH = 40;
    let raf = 0, px = 0, py = 0;
    const update = () => {
      raf = 0;
      document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
        const b = el.getBoundingClientRect();
        const near = px > b.left - REACH && px < b.right + REACH && py > b.top - REACH && py < b.bottom + REACH;
        if (!near) { if (el.style.transform) el.style.transform = ""; return; }
        const dx = Math.max(-1, Math.min(1, (px - (b.left + b.width / 2)) / (b.width / 2)));
        const dy = Math.max(-1, Math.min(1, (py - (b.top + b.height / 2)) / (b.height / 2)));
        el.style.transform = `translate3d(${dx * PULL}px,${dy * PULL}px,0)`;
      });
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX; py = e.clientY;
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => (el.style.transform = ""));
    };
  }, []);
  return null;
}
