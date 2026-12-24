"use client";
import { useEffect, useRef } from "react";
import { PRELOAD } from "@/lib/motion";
import { currentLabel, isComplete, milestone, nextDisplay, rawProgress, type PreloadTaskId } from "@/lib/preload-progress";
import { NAMES } from "@/lib/site";

const NAME = NAMES.primary.toUpperCase();
const PANELS = 4;
let killTimer = 0; // StrictMode (dev): cleanup lalu mount ulang di tick yang sama tidak boleh menghapus penanda preload.

/**
 * Preloader sekali per sesi, hanya pada kunjungan pertama yang mendarat di beranda. Angka 0-100 adalah progres NYATA dari
 * lima tugas berbobot (lib/preload-progress.ts): font, gambar hero ter-decode, window load, mesin efek siap, dan konten
 * pertama sudah tampil. Minimum 1,4 dtk (animasi terbaca), maksimum 4 dtk (lanjut apa pun status tugas). Konten tetap ada di
 * DOM (hanya overlay → LCP tidak tertunda). Skrip inline di <head> memasang html[data-preload="1"]; bila JS gagal, CSS
 * menyembunyikan overlay otomatis (animasi failsafe di globals.css).
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);
  const live = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    clearTimeout(killTimer);
    if (html.dataset.preload !== "1") return;
    try {
      sessionStorage.setItem("km-pre", "1");
    } catch {
      /* abaikan */
    }

    const done = new Set<PreloadTaskId>();
    const mark = (id: PreloadTaskId) => done.add(id);
    let dead = false;
    const guard = (fn: () => void) => () => !dead && fn();

    // (a) font: tunggu ready, beri satu frame agar font yang baru diminta ikut terhitung, cek lagi.
    document.fonts.ready
      .then(() => new Promise<void>((r) => requestAnimationFrame(() => r())))
      .then(() => document.fonts.ready)
      .then(guard(() => mark("fonts")), guard(() => mark("fonts")));
    // (b) gambar hero/portrait ter-decode.
    const img = document.querySelector<HTMLImageElement>('#beranda [data-m-layer="mid"] img');
    if (!img) mark("image");
    else img.decode().then(guard(() => mark("image")), guard(() => mark("image")));
    // (c) window load.
    if (document.readyState === "complete") mark("load");
    else window.addEventListener("load", guard(() => mark("load")), { once: true });
    // (d) mesin efek utama (GSAP/Lenis/hero motion) terinisialisasi: ditandai MotionRoot.
    const onMotion = guard(() => mark("motion"));
    if (html.dataset.motionReady === "1") mark("motion");
    else window.addEventListener("km:motion-ready", onMotion, { once: true });
    // (e) konten pertama (data dari server) sudah ada di DOM dan tergambar: dua frame setelah hidrasi.
    requestAnimationFrame(() => requestAnimationFrame(guard(() => document.getElementById("beranda") && mark("data"))));

    const t0 = performance.now();
    let last = t0;
    let shown = 0;
    let lastLabel = "";
    let lastMile = -1;
    let raf = 0;
    let warned = false;
    const timers: number[] = [];

    const finish = () => {
      root.current?.setAttribute("data-open", "true");
      // Koreografi hero (CSS murni) mulai saat panel pertama sudah terangkat → tanpa celah kosong.
      timers.push(window.setTimeout(() => (html.dataset.heroIn = "1"), 160));
      const total = PRELOAD.panel + PRELOAD.panelStagger * (PANELS - 1) + 60;
      timers.push(window.setTimeout(() => delete html.dataset.preload, total));
      timers.push(window.setTimeout(() => delete html.dataset.heroIn, total + 2400));
    };

    const frame = (t: number) => {
      const elapsed = t - t0;
      const forced = elapsed >= PRELOAD.max;
      if (forced && process.env.NODE_ENV !== "production" && done.size < 5 && !warned) {
        warned = true;
        console.warn("[preloader] batas 4 dtk tercapai; tugas belum selesai:", ["fonts", "image", "load", "motion", "data"].filter((id) => !done.has(id as PreloadTaskId)));
      }
      shown = nextDisplay(shown, { raw: rawProgress(done), elapsed, dt: t - last, forced });
      last = t;
      const v = isComplete(shown) ? 100 : Math.floor(shown);
      if (num.current) num.current.textContent = String(v).padStart(3, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${v / 100})`;
      const l = forced && v < 100 ? "Hampir siap" : currentLabel(done);
      if (label.current && l !== lastLabel) label.current.textContent = lastLabel = l;
      const m = milestone(shown);
      if (m !== lastMile) {
        lastMile = m;
        if (live.current) live.current.textContent = `Memuat ${m}%`;
      }
      if (isComplete(shown)) finish();
      else raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener("km:motion-ready", onMotion);
      // Hanya benar-benar dibongkar (bukan remount StrictMode): hapus penanda di tick berikutnya.
      killTimer = window.setTimeout(() => {
        delete html.dataset.preload;
        delete html.dataset.heroIn;
      }, 0);
    };
  }, []);

  return (
    <div ref={root} className="km-preloader" role="status" aria-live="polite">
      <span ref={live} className="sr-only">Memuat 0%</span>
      <div className="km-pl-panels" aria-hidden>
        {Array.from({ length: PANELS }, (_, i) => (
          <i key={i} style={{ "--p": i } as React.CSSProperties} />
        ))}
      </div>
      <div className="km-pl-stage" aria-hidden>
        <p className="km-pl-name font-display">
          {Array.from(NAME).map((c, i) => (
            <span key={i} className="km-pl-ch">
              <span style={{ "--c": i } as React.CSSProperties}>{c === " " ? "\u00A0" : c}</span>
            </span>
          ))}
        </p>
        <span ref={num} className="km-pl-num font-display">000</span>
        <div className="km-pl-foot">
          <span ref={label} className="label-mono">Memuat font</span>
          <span className="label-mono hidden sm:inline">Bogor, ID</span>
        </div>
        <i ref={bar} className="km-pl-bar" />
      </div>
    </div>
  );
}
