import { useEffect, useRef } from "react";

/** Garis progres scroll tipis di atas halaman (transform saja, tanpa re-render React). */
const ScrollProgress = () => {
  const bar = useRef(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-[2px] pointer-events-none" aria-hidden>
      <div ref={bar} className="h-full origin-left bg-(--km-accent)" style={{ transform: "scaleX(0)" }} />
    </div>
  );
};

export default ScrollProgress;
