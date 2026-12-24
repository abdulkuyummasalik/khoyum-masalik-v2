"use client";
// Pemuat GSAP + ScrollTrigger sekali saja (chunk dinamis, tidak masuk JS awal). Dipakai semua efek.
export type GsapKit = { gsap: typeof import("gsap").gsap; ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger };
let pending: Promise<GsapKit> | null = null;

export function loadGsap(): Promise<GsapKit> {
  pending ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    return { gsap, ScrollTrigger };
  });
  return pending;
}
