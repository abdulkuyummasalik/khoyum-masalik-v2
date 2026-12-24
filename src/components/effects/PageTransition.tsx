"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { EASE, PT } from "@/lib/motion";
import { destinationOf } from "@/lib/page-titles";
import { NAMES } from "@/lib/site";

const IN_OUT = "cubic-bezier(0.7, 0, 0.2, 1)";
const COLS = 5; // kolom per lapisan
const LAYERS = 3; // lapisan warna: signal → paper → ink (ink terakhir menutup, jadi layar tahan berwarna ink)
const STEP = 25; // jeda antar-kolom (ms)
const LAYER_STEP = 55; // jeda antar-lapisan (ms)
const PANEL_DUR = 220;

/**
 * Transisi antar-halaman publik (Fase 12): lima kolom vertikal × tiga lapisan warna (signal, paper, lalu ink) menutup layar bergelombang, teks raksasa nama
 * halaman tujuan masuk dengan topeng naik, lalu panel membuka ke halaman baru. Tutup ±450 ms, tahan ±100 ms, buka ±450 ms
 * (total ≤ 1 dtk). Halaman tujuan di-prefetch segera dan dimuat paralel; bila lambat, overlay menunggu dengan animasi idle
 * dan dibuka paksa setelah 2,5 dtk. Hanya transform dan opacity (WAAPI). Back/forward: penyingkapan singkat tanpa teks.
 * Tidak menyentuh: tautan modifier/_blank/eksternal, hash di halaman yang sama, /admin, /login, /api. Reduced-motion:
 * fade 150 ms tanpa teks. Overlay aria-hidden; setelah navigasi fokus dipindah ke h1 dan judul dokumen mengikuti metadata.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLSpanElement>(null);
  const sub = useRef<HTMLParagraphElement>(null);
  const subLabel = useRef<HTMLSpanElement>(null);
  const state = useRef({ phase: "idle" as "idle" | "closing" | "waiting" | "opening", arrived: false, openAt: 0, last: pathname, timers: [] as number[], reduced: false, quick: false, vt: null as null | (() => void) });

  const q = (sel: string) => Array.from(root.current?.querySelectorAll<HTMLElement>(sel) ?? []);
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    state.current.timers.push(id);
    return id;
  };
  const reset = () => {
    const s = state.current;
    s.timers.forEach(clearTimeout);
    s.timers = [];
    root.current?.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    if (root.current) {
      root.current.style.visibility = "hidden";
      delete root.current.dataset.on;
      delete document.documentElement.dataset.ptOn;
    }
    s.phase = "idle";
    s.arrived = false;
  };

  const open = () => {
    const el = root.current;
    const s = state.current;
    if (!el || s.phase === "opening" || s.phase === "idle") return;
    s.phase = "opening";
    s.timers.forEach(clearTimeout);
    s.timers = [];
    const html = document.documentElement;
    html.dataset.pt = "in";
    later(() => delete html.dataset.pt, 1600);
    let end = PT.fade;
    if (s.reduced) {
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: PT.fade, fill: "forwards" });
    } else {
      const k = s.quick ? 0.55 : 1; // back/forward: lebih singkat
      const dur = PANEL_DUR * k;
      end = dur + (STEP * (COLS - 1) + LAYER_STEP * (LAYERS - 1)) * k;
      q(".km-pt-layer > i").forEach((p, i) => {
        const layer = Math.floor(i / COLS);
        const delay = ((LAYERS - 1 - layer) * LAYER_STEP + (i % COLS) * STEP) * k; // ink membuka lebih dulu
        p.animate([{ transform: "translateY(0)" }, { transform: "translateY(101%)" }], { duration: dur, delay, easing: IN_OUT, fill: "forwards" });
      });
      title.current?.animate([{ transform: "translateY(0)" }, { transform: "translateY(-110%)" }], { duration: 280, easing: IN_OUT, fill: "forwards" });
      sub.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
    }
    later(() => {
      reset();
      // Fokus ke judul halaman baru (h1) tanpa menggulir; judul dokumen sudah diperbarui Next dari metadata.
      const h = document.querySelector<HTMLElement>("main h1, h1");
      if (h) {
        if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1");
        h.focus({ preventScroll: true });
      }
    }, end + 40);
  };

  /** Halaman baru siap dan waktu tahan terpenuhi → buka. */
  const settle = () => {
    const s = state.current;
    if (s.phase !== "waiting") return;
    const rest = Math.max(0, s.openAt - performance.now()); // tidak membuka sebelum tutup + tahan selesai
    // Dua frame setelah pathname berubah agar halaman baru sudah tergambar di balik panel.
    later(() => requestAnimationFrame(() => requestAnimationFrame(open)), rest);
  };

  // Pathname berubah = halaman tujuan sudah dirender.
  useEffect(() => {
    const s = state.current;
    if (pathname === s.last) return;
    s.last = pathname;
    s.arrived = true;
    if (s.vt) {
      // Transisi bersama: halaman baru sudah dirender → lepaskan snapshot "baru". Memakai setTimeout (bukan rAF): selama callback
      // transisi, rendering ditangguhkan dan rAF tidak berjalan.
      const done = s.vt;
      window.setTimeout(done, 60);
      return;
    }
    if (s.phase === "waiting") settle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const s = state.current;
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");

    const cover = (withText: boolean) => {
      const el = root.current;
      if (!el) return;
      s.reduced = mql.matches;
      el.style.visibility = "visible";
      el.dataset.on = "1";
      document.documentElement.dataset.ptOn = "1";
      el.dataset.reduced = s.reduced ? "1" : "";
      if (s.reduced) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: PT.fade, fill: "forwards" });
        return;
      }
      q(".km-pt-layer > i").forEach((p, i) => {
        const delay = Math.floor(i / COLS) * LAYER_STEP + (i % COLS) * STEP;
        p.animate([{ transform: "translateY(-101%)" }, { transform: "translateY(0)" }], { duration: withText ? PANEL_DUR : 1, delay: withText ? delay : 0, easing: IN_OUT, fill: "forwards" });
      });
      if (withText) {
        title.current?.animate([{ transform: "translateY(110%)" }, { transform: "translateY(0)" }], { duration: 400, delay: 130, easing: EASE.css, fill: "both" });
        sub.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, delay: 260, fill: "both" });
      }
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.origin !== location.origin) return;
      if (/^\/(admin|login|api)(\/|$)/.test(a.pathname) || a.pathname === location.pathname) return;
      e.preventDefault();
      if (s.phase !== "idle") return; // klik ganda cepat: abaikan, state tetap utuh
      const href = a.pathname + a.search + a.hash;
      // Transisi bersama (View Transitions API): gambar kartu berubah mulus menjadi sampul halaman detail. Tanpa dukungan browser
      // (atau reduced-motion) dipakai transisi panel di bawah.
      const frame = a.matches("[data-vt]") ? a : a.querySelector<HTMLElement>("[data-vt]");
      if (frame && typeof document.startViewTransition === "function" && !mql.matches) {
        s.phase = "closing";
        s.arrived = false;
        frame.style.viewTransitionName = "vt-cover";
        const vt = document.startViewTransition(
          () =>
            new Promise<void>((resolve) => {
              s.vt = () => {
                s.vt = null;
                resolve();
              };
              router.push(href);
              later(() => s.vt?.(), PT.wait); // batas tunggu halaman tujuan
            }),
        );
        vt.finished.finally(() => {
          frame.style.viewTransitionName = "";
          s.vt = null;
          reset();
          const h = document.querySelector<HTMLElement>("main h1, h1");
          if (h) {
            if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1");
            h.focus({ preventScroll: true });
          }
        });
        return;
      }
      const dest = destinationOf(a.pathname, a.dataset.ptTitle);
      s.phase = "closing";
      s.arrived = false;
      s.quick = false;
      if (title.current) {
        title.current.textContent = dest.title;
        title.current.style.fontSize = `min(11rem, 14vw, ${(300 / Math.max(6, dest.title.length)).toFixed(1)}vw)`;
      }
      if (subLabel.current) subLabel.current.textContent = `${dest.index} / ${dest.section}`;
      cover(true);
      router.prefetch(href); // dimuat paralel dengan animasi tutup
      // Navigasi dimulai sebelum animasi tutup selesai (lapisan signal sudah menutup di ±320 ms), sehingga halaman baru
      // dimuat paralel; panel baru membuka setelah tutup + tahan (openAt) DAN halaman tujuan siap.
      const closeMs = s.reduced ? PT.fade : PT.close;
      s.openAt = performance.now() + closeMs + (s.reduced ? 0 : PT.hold);
      later(() => {
        s.phase = "waiting";
        router.push(href);
        if (s.arrived) settle();
        // Batas tunggu: buka paksa bila halaman tujuan tak kunjung siap.
        later(open, PT.wait);
      }, Math.round(closeMs * 0.62));
    };

    // Back/forward: penyingkapan singkat tanpa teks; scroll restoration dikerjakan Next.
    const onPop = () => {
      if (location.pathname === s.last || s.phase !== "idle") return;
      s.phase = "waiting";
      s.arrived = false;
      s.quick = true;
      s.openAt = 0;
      cover(false);
      later(open, PT.wait);
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  return (
    <div ref={root} className="km-pt" aria-hidden>
      {Array.from({ length: LAYERS }, (_, l) => (
        <div key={l} className="km-pt-layer">
          {Array.from({ length: COLS }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      ))}
      <div className="km-pt-stage">
        <span className="km-pt-ring" />
        <div className="km-pt-mask">
          <span ref={title} className="km-pt-title font-display" />
        </div>
        <p ref={sub} className="km-pt-sub">
          <em className="font-serif-i">{NAMES.primary}</em>
          <span ref={subLabel} className="label-mono" />
        </p>
      </div>
    </div>
  );
}
