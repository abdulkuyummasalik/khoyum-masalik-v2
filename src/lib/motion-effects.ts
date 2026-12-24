"use client";
// Pengikat efek berbasis atribut data-m (lihat docs/MOTION.md). Dipanggil MotionRoot di dalam gsap.context sehingga
// semua tween/ScrollTrigger otomatis dibersihkan. Hanya transform dan opacity (clip-path hanya pada reveal gambar sekali jalan).
import type { GsapKit } from "@/lib/gsap-client";
import { DUR, EASE, LAYERS, STAGGER, isBelowFold, isHydrated, type MotionMode } from "@/lib/motion";
import { onFirstInput } from "@/lib/motion-input";

export type Kit = GsapKit & { mode: Exclude<MotionMode, "off">; cleanups: (() => void)[] };
type Binder = (el: HTMLElement, k: Kit) => void;

const vh = () => window.innerHeight;
const wc = (el: HTMLElement, on: boolean, prop = "transform") => {
  el.style.willChange = on ? prop : "auto";
};

// ── Parallax berlapis: SATU timeline ScrollTrigger (scrub) per section ────────────────────────────────────
// Setiap elemen `[data-layer]` (lihat lib/layer-attrs.ts) punya depth/x/rotate/scale/fade. Hero bergerak dari posisi
// rapat (progress 0) menjadi terpisah ("exploded"); section lain bergerak simetris di sekitar posisi aslinya.
const num = (el: HTMLElement, key: string) => parseFloat(el.dataset[key] ?? "") || 0;

const layered = (host: HTMLElement, k: Kit, kind: "hero" | "section") => {
  const { gsap } = k;
  const els = gsap.utils.toArray<HTMLElement>(host.querySelectorAll("[data-layer]"));
  if (!els.length || LAYERS.intensity <= 0) return;
  const I = LAYERS.intensity;
  const dy = kind === "hero" ? LAYERS.hero : LAYERS.section;
  const isHero = kind === "hero";
  const tl = gsap.timeline({
    defaults: { ease: "none", duration: 1 },
    scrollTrigger: {
      trigger: host,
      start: isHero ? "top top" : "top bottom",
      end: "bottom top",
      scrub: LAYERS.scrub,
      invalidateOnRefresh: true,
      onToggle: (s) => els.forEach((l) => wc(l, s.isActive)),
    },
  });
  els.forEach((el) => {
    const d = num(el, "depth");
    const x = num(el, "x");
    const rot = num(el, "rot");
    const sc = num(el, "scale");
    const fade = num(el, "fade");
    // Hero: 0 → nilai akhir. Section: -nilai → +nilai (posisi asli di tengah lintasan).
    const from: gsap.TweenVars = {};
    const to: gsap.TweenVars = {};
    const span = (v: () => number) => ({ from: () => (isHero ? 0 : -v()), to: v });
    if (d) {
      const p = span(() => d * dy * I * vh());
      from.y = p.from;
      to.y = p.to;
    }
    if (x) {
      const p = span(() => x * LAYERS.x * I * window.innerWidth);
      from.x = p.from;
      to.x = p.to;
    }
    if (rot) {
      from.rotation = isHero ? 0 : -rot * I;
      to.rotation = rot * I;
    }
    if (sc) {
      from.scale = isHero ? 1 : 1 - (sc * I) / 2;
      to.scale = isHero ? 1 + sc * I : 1 + (sc * I) / 2;
    }
    if (Object.keys(to).length) tl.fromTo(el, from, to, 0);
    // Hero memudar keluar sepanjang scroll; section memudar masuk di 40% pertama.
    if (fade) tl.fromTo(el, { opacity: isHero ? 1 : 1 - fade }, { opacity: isHero ? 1 - fade : 1, duration: isHero ? 1 : 0.4 }, 0);
  });
};

// ── Hero: parallax berlapis + tilt (koreografi masuk = CSS murni, lihat globals.css "m-in-*") ───────────────
const hero: Binder = (el, k) => {
  const { gsap, mode } = k;
  if (mode !== "full") return;
  layered(el, k, "hero");

  // Tilt portrait halus mengikuti kursor (±3°), ber-lerp lewat quickTo. Hanya mouse; berhenti setelah hero keluar layar.
  const tilt = gsap.utils.toArray<HTMLElement>(el.querySelectorAll("[data-m-tilt]"))[0];
  if (tilt) {
    gsap.set(tilt, { transformPerspective: 900, transformOrigin: "50% 100%" });
    const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.9, ease: "power3.out" });
    const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.9, ease: "power3.out" });
    // Glow mengikuti kursor (xPercent/yPercent: terpisah dari y/scale milik timeline scroll) dan nama bergeser tipis berlawanan arah.
    const q = (s: string) => el.querySelector<HTMLElement>(s);
    const glow = q('[data-m-layer="glow"]');
    const back = q('[data-m-layer="back"]');
    const front = q('[data-m-layer="front"]');
    const follow = (t: HTMLElement | null, prop: string, dur: number) => (t ? gsap.quickTo(t, prop, { duration: dur, ease: "power3.out" }) : null);
    const gx = follow(glow, "xPercent", 1.4);
    const gy = follow(glow, "yPercent", 1.4);
    const bx = follow(back, "x", 1.1);
    const fx = follow(front, "x", 0.9);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || window.scrollY > vh()) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / vh() - 0.5;
      ry(nx * 6);
      rx(-ny * 4);
      gx?.(nx * 60);
      gy?.(ny * 60);
      bx?.(-nx * 16);
      fx?.(-nx * 26);
    };
    window.addEventListener("pointermove", move, { passive: true });
    k.cleanups.push(() => window.removeEventListener("pointermove", move));
  }
};

/** Section dengan lapisan (data-m="layers"): satu timeline; hanya desktop (HP memakai mesin ringan). */
const layers: Binder = (el, k) => {
  if (k.mode === "full") layered(el, k, "section");
};

// ── Judul besar: huruf terurai saat masuk dan keluar (desktop; dipasang setelah interaksi pertama) ─────────────────
const chars: Binder = (el, k) => {
  if (k.mode !== "full" || LAYERS.intensity <= 0) return;
  const { gsap } = k;
  const letters = gsap.utils.toArray<HTMLElement>(el.querySelectorAll(".ch"));
  if (!letters.length) return;
  // Judul di footer (Kontak, dasar halaman) hanya masuk: tidak terurai karena pengunjung berhenti di sana.
  const exit = !el.closest("footer");
  // Setelah interaksi pertama: sebelum itu teks penuh (kontras terukur benar, tanpa keadaan setengah transparan).
  k.cleanups.push(
    onFirstInput(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top 94%", end: "bottom 4%", scrub: LAYERS.scrub, invalidateOnRefresh: true },
      });
      // Masuk (0-0,45): huruf naik dari balik topeng kata dengan stagger halus. Keluar (0,7-1): huruf terurai ke atas, miring, memudar.
      tl.fromTo(
        letters,
        { yPercent: 112, rotation: (i: number) => (i % 2 ? 6 : -6) },
        { yPercent: 0, rotation: 0, duration: 0.25, stagger: { amount: 0.2 } },
        0,
      );
      if (exit)
        tl.to(
        letters,
        { yPercent: (i: number) => -(26 + (i % 3) * 14), rotation: (i: number) => (i % 2 ? -8 : 8), opacity: 0.22, duration: 0.15, stagger: { amount: 0.15 } },
        0.7,
      );
      k.ScrollTrigger.refresh();
    }),
  );
};

// ── Gambar: parallax di dalam bingkai + reveal sekali jalan ─────────────────────────────────────────
const pimg: Binder = (frame, k) => {
  const { gsap, ScrollTrigger, mode } = k;
  const inner = frame.querySelector<HTMLElement>(".m-pimg-inner");
  if (mode === "full" && inner && frame.dataset.mParallax !== "off") {
    gsap.fromTo(
      inner,
      { yPercent: -6 },
      {
        yPercent: 6,
        ease: "none",
        scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true, onToggle: (s) => wc(inner, s.isActive) },
      },
    );
  }
  if (frame.dataset.mReveal !== "off" && isBelowFold(frame)) {
    gsap.set(frame, { clipPath: "inset(100% 0% 0% 0%)" });
    ScrollTrigger.create({
      trigger: frame,
      start: "top 90%",
      once: true,
      onEnter: () => gsap.to(frame, { clipPath: "inset(0% 0% 0% 0%)", duration: DUR.enter, ease: EASE.gsap, clearProps: "clipPath" }),
    });
  }
};

// ── Teks: kata demi kata terisi mengikuti scroll ────────────────────────────────────────────────────
const words: Binder = (el, k) => {
  const { gsap } = k;
  const ws = gsap.utils.toArray<HTMLElement>(el.querySelectorAll("[data-w]"));
  if (!ws.length) return;
  // Dipasang setelah interaksi pertama: sebelum itu teks penuh (kontras terukur benar, tidak ada keadaan setengah-redup).
  k.cleanups.push(
    onFirstInput(() => {
      gsap.fromTo(
        ws,
        { opacity: 0.16 },
        { opacity: 1, ease: "none", stagger: STAGGER.words, scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 52%", scrub: true } },
      );
      k.ScrollTrigger.refresh();
    }),
  );
};

// ── Daftar: reveal berurutan (batch) ────────────────────────────────────────────────────────────────
const revealItems = (list: HTMLElement, k: Kit) => {
  const { gsap, ScrollTrigger } = k;
  const items = gsap.utils.toArray<HTMLElement>(list.querySelectorAll("[data-m-item]")).filter((i) => isBelowFold(i));
  if (!items.length) return;
  gsap.set(items, { opacity: 0, y: 36 });
  ScrollTrigger.batch(items, {
    start: "top 90%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: DUR.reveal,
        ease: EASE.gsap,
        stagger: STAGGER.items,
        overwrite: true,
        onStart: () => batch.forEach((b) => wc(b as HTMLElement, true, "transform, opacity")),
        onComplete: () =>
          batch.forEach((b) => {
            const n = b as HTMLElement;
            wc(n, false);
            n.style.removeProperty("transform");
            n.style.removeProperty("opacity");
          }),
      }),
  });
};
const reveal: Binder = (el, k) => revealItems(el, k);

// ── Layanan: kartu menumpuk (sticky di CSS) + skala/redup kartu di bawahnya; mode lite = reveal biasa ──────
const stack: Binder = (el, k) => {
  if (k.mode !== "full") return revealItems(el, k);
  const { gsap } = k;
  const items = gsap.utils.toArray<HTMLElement>(el.children);
  items.forEach((li, i) => {
    const next = items[i + 1];
    const card = li.firstElementChild as HTMLElement | null;
    if (!next || !card) return;
    const dim = li.querySelector<HTMLElement>("[data-m-dim]");
    const st = {
      trigger: next,
      start: "top bottom",
      end: () => `top ${96 + 18 * i + 80}`,
      scrub: true,
      invalidateOnRefresh: true,
      onToggle: (s: { isActive: boolean }) => wc(card, s.isActive),
    };
    gsap.fromTo(card, { scale: 1 }, { scale: 0.94, transformOrigin: "50% 0%", ease: "none", scrollTrigger: st });
    if (dim) gsap.fromTo(dim, { opacity: 0 }, { opacity: 0.55, ease: "none", scrollTrigger: st });
  });
};

// ── Pengalaman: garis timeline tergambar + baris menyala saat tercapai (dipasang setelah interaksi pertama) ───────
const timeline: Binder = (el, k) => {
  const { gsap, ScrollTrigger } = k;
  const line = el.querySelector<HTMLElement>("[data-m-line]");
  const rows = gsap.utils.toArray<HTMLElement>(el.querySelectorAll("[data-m-row]"));
  rows.forEach((row) => {
    if (!isBelowFold(row, 0.7)) row.dataset.lit = "1";
  });
  k.cleanups.push(
    onFirstInput(() => {
      if (line) {
        gsap.set(line, { scaleY: 0, transformOrigin: "50% 0%" });
        gsap.to(line, { scaleY: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 72%", end: "bottom 62%", scrub: true } });
      }
      rows.forEach((row) => {
        if (row.dataset.lit) return;
        row.setAttribute("data-dim", "");
        ScrollTrigger.create({
          trigger: row,
          start: "top 70%",
          onEnter: () => {
            row.removeAttribute("data-dim");
            row.dataset.lit = "1";
          },
          onLeaveBack: () => {
            row.setAttribute("data-dim", "");
            delete row.dataset.lit;
          },
        });
      });
      ScrollTrigger.refresh();
    }),
  );
};

// ── Kontak: isi naik dari bawah saat section masuk (versi sederhana efek tirai; tanpa sticky → anchor aman) ──
const rise: Binder = (el, k) => {
  const { gsap } = k;
  const host = (el.closest("section, footer") as HTMLElement | null) ?? el;
  if (!isBelowFold(host)) return;
  gsap.fromTo(
    el,
    { y: k.mode === "full" ? 90 : 40 },
    { y: 0, ease: "none", scrollTrigger: { trigger: host, start: "top bottom", end: "top 35%", scrub: true } },
  );
};

const BINDERS: Record<string, Binder> = { hero, layers, chars, pimg, words, reveal, stack, timeline, rise };

/** Pasang efek pada elemen `[data-m]` yang belum terikat di bawah `root`; elemen yang diikat dicatat di `bound`. */
export function bindTree(root: ParentNode, k: Kit, bound: HTMLElement[]) {
  const list = Array.from(root.querySelectorAll<HTMLElement>("[data-m]"));
  if (root instanceof HTMLElement && root.matches("[data-m]")) list.unshift(root);
  for (const el of list) {
    if (el.dataset.mb) continue;
    const fn = BINDERS[el.dataset.m ?? ""];
    if (!fn || !isHydrated(el)) continue; // belum dihidrasi: dicoba lagi oleh MotionRoot
    el.dataset.mb = "1";
    bound.push(el);
    try {
      fn(el, k);
    } catch (e) {
      console.warn("[motion] gagal mengikat", el.dataset.m, e);
    }
  }
}
