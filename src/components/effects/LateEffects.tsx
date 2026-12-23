"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { AnalyticsInit } from "./AnalyticsInit";
import { EasterEgg } from "./EasterEgg";
import { PageTransition } from "./PageTransition";

const PointerEffects = dynamic(() => import("./PointerEffects"), { ssr: false });

const idle = (fn: () => void, timeout: number) =>
  "requestIdleCallback" in window ? window.requestIdleCallback(fn, { timeout }) : globalThis.setTimeout(fn, 200);

/**
 * Efek non-kritis, dimuat sebagai chunk terpisah setelah idle (lihat SiteEffects). Dipasang bertahap
 * (satu tahap per idle callback) supaya tidak menjadi satu long task, dan efek khusus mouse
 * (kursor, magnetik) tidak dimuat sama sekali di layar sentuh.
 */
export default function LateEffects({ analytics = true }: { analytics?: boolean }) {
  const [stage, setStage] = useState(0);
  const [fine, setFine] = useState(false);
  useEffect(() => {
    idle(() => {
      setFine(window.matchMedia("(pointer: fine) and (hover: hover)").matches);
      setStage(1);
    }, 1500);
    idle(() => idle(() => setStage(2), 2500), 1500);
  }, []);
  return (
    <>
      <PageTransition />
      {stage >= 1 && <EasterEgg />}
      {stage >= 1 && fine && <PointerEffects />}
      {stage >= 2 && analytics && <AnalyticsInit />}
    </>
  );
}
