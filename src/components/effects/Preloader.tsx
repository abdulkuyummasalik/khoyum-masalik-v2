"use client";
import { useEffect, useRef } from "react";

/**
 * Preloader sekali per sesi: angka 000→100 (Anton) lalu dua panel membuka seperti tirai (±1,2 dtk).
 * Konten halaman tetap ada di DOM (ini hanya overlay) sehingga LCP tidak tertunda. Tampil hanya bila skrip
 * inline di <head> memasang html[data-preload="1"] (belum pernah tampil di sesi ini, bukan reduced-motion,
 * bukan /admin atau /login). CSS menyembunyikan overlay otomatis setelah 4 dtk bila JS gagal.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.preload !== "1") return;
    try {
      sessionStorage.setItem("km-pre", "1");
    } catch {
      /* abaikan */
    }
    const DURATION = 650;
    const t0 = performance.now();
    let raf = 0;
    let timer = 0;
    let heroTimer = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / DURATION);
      const eased = 1 - Math.pow(1 - p, 3);
      if (num.current) num.current.textContent = String(Math.round(eased * 100)).padStart(3, "0");
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        root.current?.setAttribute("data-open", "true");
        // Koreografi masuk hero (CSS murni, lihat "Fase 11" di globals.css) mulai tepat saat tirai terbuka.
        html.dataset.heroIn = "1";
        timer = window.setTimeout(() => delete html.dataset.preload, 650);
        heroTimer = window.setTimeout(() => delete html.dataset.heroIn, 3200);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      clearTimeout(heroTimer);
      delete html.dataset.heroIn;
      delete html.dataset.preload;
    };
  }, []);

  return (
    <div ref={root} className="km-preloader" aria-hidden>
      <div className="km-preloader-panel top" />
      <div className="km-preloader-panel bottom" />
      <span ref={num} className="km-preloader-num font-display">000</span>
    </div>
  );
}
