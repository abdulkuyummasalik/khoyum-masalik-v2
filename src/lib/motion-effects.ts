"use client";
// Pengikat efek berbasis atribut data-m (lihat docs/MOTION.md). Dipanggil MotionRoot di dalam gsap.context sehingga
// semua tween/ScrollTrigger otomatis dibersihkan. Hanya transform dan opacity (clip-path hanya pada reveal gambar sekali jalan).
import type { GsapKit } from "@/lib/gsap-client";
import { DUR, EASE, STAGGER, isBelowFold, type MotionMode } from "@/lib/motion";
import { onFirstInput } from "@/lib/motion-input";

export type Kit = GsapKit & { mode: Exclude<MotionMode, "off">; cleanups: (() => void)[] };
type Binder = (el: HTMLElement, k: Kit) => void;

const vh = () => window.innerHeight;
const wc = (el: HTMLElement, on: boolean, prop = "transform") => {
  el.style.willChange = on ? prop : "auto";
};

// ── Hero: parallax berlapis + tilt (koreografi masuk = CSS murni, lihat globals.css "m-in-*") ───────────────
const hero: Binder = (el, k) => {
  const { gsap, mode } = k;
  if (mode !== "full") return;
  const pick = (s: string) => gsap.utils.toArray<HTMLElement>(el.querySelectorAll(s));
  const layer = (n: string) => pick(`[data-m-layer="${n}"]`);

  // Parallax berlapis (scrub). Nilai relatif tinggi viewport; lapisan lambat (glow, nama belakang) vs cepat (nama depan).
  const layers = [...layer("glow"), ...layer("back"), ...layer("mid"), ...layer("front"), ...layer("copy"), ...layer("marquee")];
  const trigger = {
    trigger: el,
    start: "top top",
    end: "bottom top",
    scrub: true,
    invalidateOnRefresh: true,
    onToggle: (s: { isActive: boolean }) => layers.forEach((l) => wc(l, s.isActive)),
  };
  gsap.to(layer("glow"), { y: () => vh() * 0.16, scale: 1.12, ease: "none", scrollTrigger: trigger });
  gsap.to(layer("back"), { y: () => -vh() * 0.06, ease: "none", scrollTrigger: trigger });
  gsap.to(layer("mid"), { y: () => -vh() * 0.12, scale: 1.06, ease: "none", scrollTrigger: trigger });
  gsap.to(layer("front"), { y: () => -vh() * 0.22, ease: "none", scrollTrigger: trigger });
  gsap.to(layer("copy"), { y: () => -vh() * 0.05, ease: "none", scrollTrigger: trigger });
  gsap.to(layer("marquee"), { y: () => -vh() * 0.03, ease: "none", scrollTrigger: trigger });

  // Tilt portrait halus mengikuti kursor (±3°), ber-lerp lewat quickTo. Hanya mouse; berhenti setelah hero keluar layar.
  const tilt = pick("[data-m-tilt]")[0];
  if (tilt) {
    gsap.set(tilt, { transformPerspective: 900, transformOrigin: "50% 100%" });
    const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.9, ease: "power3.out" });
    const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.9, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || window.scrollY > vh()) return;
      ry((e.clientX / window.innerWidth - 0.5) * 6);
      rx(-(e.clientY / vh() - 0.5) * 4);
    };
    window.addEventListener("pointermove", move, { passive: true });
    k.cleanups.push(() => window.removeEventListener("pointermove", move));
  }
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

const BINDERS: Record<string, Binder> = { hero, pimg, words, reveal, stack, timeline, rise };

/** Pasang efek pada elemen `[data-m]` yang belum terikat di bawah `root`; elemen yang diikat dicatat di `bound`. */
export function bindTree(root: ParentNode, k: Kit, bound: HTMLElement[]) {
  const list = Array.from(root.querySelectorAll<HTMLElement>("[data-m]"));
  if (root instanceof HTMLElement && root.matches("[data-m]")) list.unshift(root);
  for (const el of list) {
    if (el.dataset.mb) continue;
    const fn = BINDERS[el.dataset.m ?? ""];
    if (!fn) continue;
    el.dataset.mb = "1";
    bound.push(el);
    try {
      fn(el, k);
    } catch (e) {
      console.warn("[motion] gagal mengikat", el.dataset.m, e);
    }
  }
}
