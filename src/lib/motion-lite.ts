"use client";
// Mesin ringan untuk layar sentuh / sempit ("lite"): tanpa GSAP/ScrollTrigger/Lenis (nol vendor JS di HP, TBT aman).
// IntersectionObserver + Web Animations API + satu pendengar scroll ber-rAF. Hanya transform, opacity, dan clip-path sekali jalan.
// Efeknya sama dengan versi GSAP untuk: reveal daftar, reveal gambar, kata terisi, garis timeline, "naik" Kontak.
import { DUR, EASE, LAYERS, STAGGER, isBelowFold, isHydrated } from "@/lib/motion";
import { onFirstInput } from "@/lib/motion-input";

type Cleanup = (() => void)[];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easing = EASE.css;

/** Satu pendengar scroll untuk semua efek scrub; hanya memproses elemen yang sedang dekat viewport. */
const scrubbers = new Set<{ el: HTMLElement; run: (vh: number) => void }>();
let raf = 0;
let listening = false;
const tick = () => {
  raf = 0;
  const vh = window.innerHeight;
  scrubbers.forEach((s) => {
    const r = s.el.getBoundingClientRect();
    if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) return;
    s.run(vh);
  });
};
const onScroll = () => {
  if (!raf) raf = requestAnimationFrame(tick);
};
function addScrub(el: HTMLElement, run: (vh: number) => void, cleanups: Cleanup) {
  const s = { el, run };
  scrubbers.add(s);
  if (!listening) {
    listening = true;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
  }
  onScroll();
  cleanups.push(() => {
    scrubbers.delete(s);
    if (!scrubbers.size && listening) {
      listening = false;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
}

const once = (els: HTMLElement[], cb: (batch: HTMLElement[]) => void, cleanups: Cleanup, margin = "0px 0px -10% 0px") => {
  const io = new IntersectionObserver(
    (entries) => {
      const batch = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
      batch.forEach((b) => io.unobserve(b));
      if (batch.length) cb(batch);
    },
    { rootMargin: margin },
  );
  els.forEach((e) => io.observe(e));
  cleanups.push(() => io.disconnect());
};

const reveal = (list: HTMLElement, cleanups: Cleanup) => {
  const items = [...list.querySelectorAll<HTMLElement>("[data-m-item]")].filter((i) => isBelowFold(i));
  if (!items.length) return;
  items.forEach((i) => (i.style.opacity = "0"));
  once(
    items,
    (batch) =>
      batch.forEach((el, n) => {
        const a = el.animate([{ opacity: 0, transform: "translateY(36px)" }, { opacity: 1, transform: "none" }], {
          duration: DUR.reveal * 1000,
          delay: n * STAGGER.items * 1000,
          easing,
          fill: "backwards",
        });
        el.style.opacity = "";
        a.onfinish = () => a.cancel();
      }),
    cleanups,
  );
};

const pimg = (frame: HTMLElement, cleanups: Cleanup) => {
  if (frame.dataset.mReveal === "off" || !isBelowFold(frame)) return;
  frame.style.clipPath = "inset(100% 0% 0% 0%)";
  once(
    [frame],
    ([f]) => {
      const a = f.animate([{ clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }], { duration: DUR.enter * 1000, easing, fill: "backwards" });
      f.style.clipPath = "";
      a.onfinish = () => a.cancel();
    },
    cleanups,
    "0px 0px -8% 0px",
  );
};

const words = (el: HTMLElement, cleanups: Cleanup) => {
  const ws = [...el.querySelectorAll<HTMLElement>("[data-w]")];
  if (!ws.length) return;
  let armed = false;
  const run = (vh: number) => {
    if (!armed) return;
    const r = el.getBoundingClientRect();
    const p = clamp((vh * 0.82 - r.top) / (vh * 0.82 - (vh * 0.52 - r.height)));
    const n = ws.length;
    ws.forEach((w, i) => (w.style.opacity = String(0.16 + 0.84 * clamp(p * (n + 1) - i))));
  };
  cleanups.push(
    onFirstInput(() => {
      armed = true;
      addScrub(el, run, cleanups);
    }),
  );
  cleanups.push(() => ws.forEach((w) => (w.style.opacity = "")));
};

const timeline = (el: HTMLElement, cleanups: Cleanup) => {
  const rows = [...el.querySelectorAll<HTMLElement>("[data-m-row]")];
  const line = el.querySelector<HTMLElement>("[data-m-line]");
  rows.forEach((r) => {
    if (!isBelowFold(r, 0.7)) r.dataset.lit = "1";
  });
  cleanups.push(
    onFirstInput(() => {
      if (line) {
        line.style.transform = "scaleY(0)";
        addScrub(
          el,
          (vh) => {
            const r = el.getBoundingClientRect();
            const p = clamp((vh * 0.72 - r.top) / (vh * 0.72 - (vh * 0.62 - r.height)));
            line.style.transform = `scaleY(${p})`;
          },
          cleanups,
        );
      }
      const dim = rows.filter((r) => !r.dataset.lit);
      dim.forEach((r) => r.setAttribute("data-dim", ""));
      once(
        dim,
        (batch) =>
          batch.forEach((r) => {
            r.removeAttribute("data-dim");
            r.dataset.lit = "1";
          }),
        cleanups,
        "0px 0px -30% 0px",
      );
    }),
  );
  cleanups.push(() => {
    if (line) line.style.transform = "";
    rows.forEach((r) => r.removeAttribute("data-dim"));
  });
};

const rise = (el: HTMLElement, cleanups: Cleanup) => {
  const host = (el.closest("section, footer") as HTMLElement | null) ?? el;
  if (!isBelowFold(host)) return;
  addScrub(
    host,
    (vh) => {
      const r = host.getBoundingClientRect();
      const p = clamp((vh - r.top) / (vh - vh * 0.35));
      el.style.transform = `translate3d(0, ${(1 - p) * 40}px, 0)`;
    },
    cleanups,
  );
  cleanups.push(() => (el.style.transform = ""));
};

/**
 * Parallax berlapis versi HP: hanya elemen `[data-layer][data-lite]` (2-3 per section), hanya sumbu y, pergeseran kecil,
 * tanpa rotasi/skala/fade. Hero: 0 → akhir (rapat lalu terpisah); section: simetris di sekitar posisi asli.
 */
const layers = (host: HTMLElement, cleanups: Cleanup) => {
  const els = [...host.querySelectorAll<HTMLElement>("[data-layer][data-lite]")];
  if (!els.length || LAYERS.intensity <= 0) return;
  const isHero = host.dataset.m === "hero";
  const depths = els.map((e) => parseFloat(e.dataset.depth ?? "") || 0);
  let idle = 0;
  addScrub(
    host,
    (vh) => {
      const r = host.getBoundingClientRect();
      const p = isHero ? clamp(-r.top / Math.max(1, r.height)) : clamp((vh - r.top) / (vh + r.height));
      const t = isHero ? p : 2 * p - 1;
      els.forEach((el, i) => {
        el.style.willChange = "transform";
        el.style.transform = `translate3d(0, ${(depths[i] * LAYERS.lite * LAYERS.intensity * vh * t).toFixed(1)}px, 0)`;
      });
      // will-change hanya selama bergerak: dilepas 180 ms setelah scroll berhenti.
      clearTimeout(idle);
      idle = window.setTimeout(() => els.forEach((el) => (el.style.willChange = "")), 180);
    },
    cleanups,
  );
  cleanups.push(() => {
    clearTimeout(idle);
    els.forEach((el) => {
      el.style.transform = "";
      el.style.willChange = "";
    });
  });
};

const BINDERS: Record<string, (el: HTMLElement, c: Cleanup) => void> = { reveal, stack: reveal, pimg, words, timeline, rise, layers, hero: layers, chars: () => {} };

/** Pasang efek ringan; mengembalikan true bila ada binder untuk elemen ini. */
export function bindLite(root: ParentNode, cleanups: Cleanup, bound: HTMLElement[]) {
  const list = Array.from(root.querySelectorAll<HTMLElement>("[data-m]"));
  if (root instanceof HTMLElement && root.matches("[data-m]")) list.unshift(root);
  for (const el of list) {
    if (el.dataset.mb) continue;
    const fn = BINDERS[el.dataset.m ?? ""];
    if (!fn || !isHydrated(el)) continue; // belum dihidrasi: dicoba lagi oleh MotionRoot
    el.dataset.mb = "1";
    bound.push(el);
    fn(el, cleanups);
  }
}
