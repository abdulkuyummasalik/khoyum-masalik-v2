"use client";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Marquee yang bereaksi ke scroll: kecepatan naik saat scroll cepat, arah membalik saat scroll ke atas.
 * rAF hanya berjalan saat terlihat dan tab aktif; hanya transform. Reduced-motion: statis.
 * `direction` = arah dasar saat scroll turun (-1 ke kiri, 1 ke kanan).
 */
export function VelocityMarquee({
  children,
  direction = -1,
  speed = 70,
  className = "",
}: {
  children: ReactNode;
  direction?: 1 | -1;
  speed?: number;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const tr = track.current;
    if (!el || !tr || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    const measure = () => {
      width = (tr.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(tr);

    let x = 0;
    let flip = 1; // arah terlerp: 1 = turun, -1 = naik
    let boost = 0;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let raf = 0;
    let visible = false;

    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - lastT) / 1000);
      lastT = t;
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (Math.abs(dy) > 1) flip += ((dy > 0 ? 1 : -1) - flip) * 0.15;
      boost += (Math.min(Math.abs(dy) / Math.max(dt, 0.001) / 900, 5) - boost) * 0.1;
      if (width > 0) {
        x += direction * flip * speed * (1 + boost) * dt;
        if (x <= -width) x += width;
        if (x > 0) x -= width;
        tr.style.transform = `translate3d(${x}px,0,0)`;
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (raf || !visible || document.hidden) return;
      lastT = performance.now();
      lastY = window.scrollY;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(el);
    const onVis = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [direction, speed]);

  return (
    <div ref={root} className={`overflow-hidden ${className}`} role="presentation">
      <div ref={track} className="flex w-max will-change-transform">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>{children}</div>
      </div>
    </div>
  );
}
