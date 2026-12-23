"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const LateEffects = dynamic(() => import("./LateEffects"), { ssr: false });

/**
 * Pintu masuk efek situs publik (hanya dipasang di route group (site)). Efek dimuat setelah browser idle atau
 * interaksi pertama, supaya tidak menambah JS awal / TBT. /admin dan /login berada di luar group ini.
 */
export function SiteEffects({ analytics = true }: { analytics?: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      setReady(true);
    };
    const events = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((ev) => window.addEventListener(ev, go, { once: true, passive: true }));
    const hasRic = "requestIdleCallback" in window;
    const idle = hasRic ? window.requestIdleCallback(go, { timeout: 5000 }) : globalThis.setTimeout(go, 2500);
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, go));
      if (hasRic) window.cancelIdleCallback(idle as number);
      else clearTimeout(idle as ReturnType<typeof setTimeout>);
    };
  }, []);
  return ready ? <LateEffects analytics={analytics} /> : null;
}
