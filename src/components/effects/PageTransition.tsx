"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const EASE = "cubic-bezier(0.7, 0, 0.2, 1)";

/**
 * Transisi antar-halaman publik: panel signal menyapu layar (Web Animations API, hanya transform), lalu judul
 * halaman baru masuk per baris (CSS html[data-pt="in"]). Klik tautan internal dicegat dan diteruskan lewat
 * router.push; tombol back/forward, scroll restoration, tautan modifier (Ctrl/Cmd/Shift), target _blank,
 * hash di halaman yang sama, serta /admin, /login, /api tidak disentuh. Mati saat reduced-motion.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  const fallback = useRef(0);

  const uncover = () => {
    const el = panel.current;
    if (!el || !pending.current) return;
    pending.current = false;
    clearTimeout(fallback.current);
    const html = document.documentElement;
    html.dataset.pt = "in";
    el.animate([{ transform: "translateX(0)" }, { transform: "translateX(101%)" }], { duration: 480, easing: EASE, fill: "forwards" }).finished
      .catch(() => {})
      .finally(() => {
        el.getAnimations().forEach((a) => a.cancel());
        el.style.visibility = "hidden";
        window.setTimeout(() => delete html.dataset.pt, 1200);
      });
  };

  // Halaman baru siap (pathname berubah) → buka panel.
  useEffect(uncover, [pathname]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || pending.current) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.origin !== location.origin) return;
      if (/^\/(admin|login|api)(\/|$)/.test(a.pathname) || a.pathname === location.pathname) return;
      const el = panel.current;
      if (!el) return;
      e.preventDefault();
      pending.current = true;
      el.style.visibility = "visible";
      el.animate([{ transform: "translateX(-101%)" }, { transform: "translateX(0)" }], { duration: 380, easing: EASE, fill: "forwards" }).finished
        .then(() => router.push(a.pathname + a.search + a.hash))
        .catch(() => router.push(a.pathname + a.search + a.hash));
      fallback.current = window.setTimeout(uncover, 3500); // jaga-jaga bila navigasi gagal
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return <div ref={panel} className="km-pt-panel" aria-hidden />;
}
