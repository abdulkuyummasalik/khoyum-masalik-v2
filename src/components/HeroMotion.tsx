"use client";
import { useEffect, useRef } from "react";

/**
 * Parallax hero (GSAP ScrollTrigger, dimuat dinamis setelah hidrasi). Hanya transform.
 * Nama belakang naik lambat, portrait sedang, nama depan paling cepat.
 * Mati di HP (<768px), layar sentuh, dan saat reduced-motion.
 */
export function HeroMotion({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const off =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(max-width: 767px)").matches ||
      window.matchMedia("(pointer: coarse)").matches;
    if (off) return;
    let revert: (() => void) | undefined;
    let cancelled = false;
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        const trigger = { trigger: el, start: "top top", end: "bottom top", scrub: true };
        gsap.to("[data-parallax='back']", { y: -90, ease: "none", scrollTrigger: trigger });
        gsap.to("[data-parallax='mid']", { y: -150, ease: "none", scrollTrigger: trigger });
        gsap.to("[data-parallax='front']", { y: -230, ease: "none", scrollTrigger: trigger });
      }, el);
      revert = () => ctx.revert();
    });
    return () => {
      cancelled = true;
      revert?.();
    };
  }, []);
  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
