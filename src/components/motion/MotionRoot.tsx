"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { loadGsap, type GsapKit } from "@/lib/gsap-client";
import { motionMode } from "@/lib/motion";
import { bindTree, type Kit } from "@/lib/motion-effects";
import { bindLite } from "@/lib/motion-lite";
import { setLenis } from "@/lib/scroll";

type Engine = ({ kind: "lite" } | ({ kind: "full" } & GsapKit)) | null;

/**
 * Satu-satunya mesin gerak situs publik (dipasang di layout (site); /admin dan /login tidak terkena). Tiga tingkat:
 *  - off  (reduced-motion): tidak memuat apa pun, konten statis penuh.
 *  - lite (layar sentuh/sempit): mesin ringan tanpa GSAP/Lenis (lib/motion-lite.ts), scroll native.
 *  - full (desktop): Lenis + GSAP ScrollTrigger dalam SATU loop (gsap.ticker), dimuat saat browser idle.
 * Setiap pergantian halaman efek diikat ulang dari atribut `data-m` dan dibersihkan total saat navigasi/unmount.
 * Node yang datang belakangan (streaming Suspense, daftar terfilter) diikat lewat MutationObserver.
 */
export function MotionRoot() {
  const pathname = usePathname();
  const engine = useRef<Promise<Engine>>(Promise.resolve(null));

  // Mesin: dipilih sekali per masa pakai layout.
  useEffect(() => {
    const mode = motionMode();
    // Tanda "mesin efek siap" untuk progres preloader (tugas nyata, lihat lib/preload-progress.ts).
    const announce = () => {
      document.documentElement.dataset.motionReady = "1";
      window.dispatchEvent(new Event("km:motion-ready"));
    };
    if (mode === "off") {
      engine.current = Promise.resolve(null);
      return;
    }
    if (mode === "lite") {
      engine.current = Promise.resolve({ kind: "lite" });
      announce();
      return;
    }
    let dead = false;
    let teardown: (() => void) | undefined;
    const html = document.documentElement;

    const start = () => {
      engine.current = (async () => {
        const [kit, lenisMod] = await Promise.all([loadGsap(), import("lenis")]);
        if (dead) return null;
        const { gsap, ScrollTrigger } = kit;
        const Lenis = lenisMod.default;
        // lerp ±0,09, wheel halus; sentuh memakai scroll native (syncTouch mati); autoRaf mati: loop tunggal = gsap.ticker.
        const l = new Lenis({ lerp: 0.09, smoothWheel: true, syncTouch: false, autoRaf: false });
        setLenis(l);
        html.classList.add("lenis");
        l.on("scroll", ScrollTrigger.update);
        const tick = (t: number) => l.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        // Jeda seluruh loop saat tab tersembunyi.
        const onVis = () => (document.hidden ? gsap.ticker.sleep() : gsap.ticker.wake());
        document.addEventListener("visibilitychange", onVis);
        teardown = () => {
          document.removeEventListener("visibilitychange", onVis);
          gsap.ticker.remove(tick);
          gsap.ticker.lagSmoothing(500, 33);
          l.destroy();
          setLenis(null);
          html.classList.remove("lenis");
        };
        return { kind: "full" as const, gsap, ScrollTrigger };
      })();
      engine.current.then(announce, announce);
    };

    // Tunggu browser idle supaya tidak menambah TBT saat dimuat.
    // Saat preloader tampil, mesin dimuat segera (itu salah satu tugas progresnya); selain itu menunggu idle.
    const usedRic = "requestIdleCallback" in window && html.dataset.preload !== "1";
    const idle = usedRic ? window.requestIdleCallback(start, { timeout: 800 }) : window.setTimeout(start, html.dataset.preload === "1" ? 0 : 300);
    engine.current = Promise.resolve(null); // diganti start() saat idle; efek pengikat menunggunya
    return () => {
      dead = true;
      if (usedRic) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      teardown?.();
    };
  }, []);

  // Ikat efek halaman aktif; bersihkan total saat berpindah halaman.
  useEffect(() => {
    let cancelled = false;
    let ctx: { add: (f: () => void) => void; revert: () => void } | undefined;
    let mo: MutationObserver | undefined;
    let refreshTimer = 0;
    let onLoad: (() => void) | undefined;
    const bound: HTMLElement[] = [];
    const cleanups: (() => void)[] = [];

    const ready = (async (): Promise<Engine> => {
      if (motionMode() === "off") return null;
      // Mode full memakai start() idle: tunggu sampai mesin benar-benar dibuat (maks. ±20 dtk).
      for (let i = 0; i < 400 && !cancelled; i++) {
        const e = await engine.current.catch(() => null);
        if (e) return e;
        await new Promise((r) => setTimeout(r, 50));
      }
      return null;
    })();

    ready.then((eng) => {
      if (cancelled || !eng) return;
      const scope = document.getElementById("konten") ?? document.body;

      // Elemen yang belum dihidrasi (Suspense streaming) dilewati bindTree/bindLite; dicoba lagi tiap 200 ms (maks. 12 dtk).
      const retry = (rebind: () => void) => {
        let tries = 0;
        const id = window.setInterval(() => {
          if (cancelled || ++tries > 60 || !scope.querySelector("[data-m]:not([data-mb])")) return clearInterval(id);
          rebind();
        }, 200);
        cleanups.push(() => clearInterval(id));
      };

      if (eng.kind === "lite") {
        bindLite(scope, cleanups, bound);
        retry(() => bindLite(scope, cleanups, bound));
        let queue: Node[] = [];
        let raf = 0;
        mo = new MutationObserver((muts) => {
          for (const m of muts) m.addedNodes.forEach((n) => n.nodeType === 1 && queue.push(n));
          if (queue.length && !raf)
            raf = requestAnimationFrame(() => {
              raf = 0;
              const nodes = queue;
              queue = [];
              nodes.forEach((n) => bindLite(n as HTMLElement, cleanups, bound));
            });
        });
        mo.observe(scope, { childList: true, subtree: true });
        return;
      }

      const { gsap, ScrollTrigger } = eng;
      const k: Kit = { gsap, ScrollTrigger, mode: "full", cleanups };
      ctx = gsap.context(() => {}) as typeof ctx;
      const refresh = () => {
        clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(() => !cancelled && ScrollTrigger.refresh(), 140);
      };
      ctx!.add(() => bindTree(scope, k, bound));
      refresh();
      retry(() => {
        ctx!.add(() => bindTree(scope, k, bound));
        refresh();
      });

      let queue: Node[] = [];
      let raf = 0;
      mo = new MutationObserver((muts) => {
        for (const m of muts) m.addedNodes.forEach((n) => n.nodeType === 1 && queue.push(n));
        if (queue.length && !raf)
          raf = requestAnimationFrame(() => {
            raf = 0;
            const nodes = queue;
            queue = [];
            ctx!.add(() => nodes.forEach((n) => bindTree(n as HTMLElement, k, bound)));
            refresh();
          });
      });
      mo.observe(scope, { childList: true, subtree: true });

      // Posisi dihitung ulang setelah font dan seluruh gambar siap (gambar berbingkai rasio tetap → tanpa CLS).
      document.fonts?.ready.then(refresh);
      if (document.readyState !== "complete") {
        onLoad = refresh;
        window.addEventListener("load", onLoad, { once: true });
      }
    });

    return () => {
      cancelled = true;
      clearTimeout(refreshTimer);
      mo?.disconnect();
      if (onLoad) window.removeEventListener("load", onLoad);
      cleanups.forEach((f) => f());
      ctx?.revert();
      bound.forEach((el) => delete el.dataset.mb);
    };
  }, [pathname]);

  return null;
}
