// Confetti kecil (canvas, tanpa dependensi). Dimuat lazy oleh EasterEgg.
/** Confetti kecil. `x`/`y` = titik asal (px viewport, bawaan tengah layar), `count` jumlah keping, `power` kekuatan lontaran. */
export function burst(o: { x?: number; y?: number; count?: number; power?: number } = {}) {
  const root = document.documentElement;
  const signal = getComputedStyle(root).getPropertyValue("--signal").trim() || "#ff5a1f";
  const colors = [signal, signal, "#f2eee5", "#d4ff3f", "#0d0d0e"];
  const canvas = document.createElement("canvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth, H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = `position:fixed;inset:0;width:${W}px;height:${H}px;z-index:9997;pointer-events:none`;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);
  document.body.appendChild(canvas);
  const power = o.power ?? 1;
  const parts = Array.from({ length: o.count ?? 70 }, () => ({
    x: o.x ?? W / 2, y: o.y ?? H * 0.62,
    vx: (Math.random() - 0.5) * 16 * power, vy: -(6 + Math.random() * 10) * power,
    w: 6 + Math.random() * 6, h: 3 + Math.random() * 4,
    r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
    c: colors[Math.floor(Math.random() * colors.length)],
  }));
  const t0 = performance.now();
  const frame = (t: number) => {
    const age = (t - t0) / 1600;
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - age);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (age < 1) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}
