"use client";
import { useSyncExternalStore } from "react";
import { motionMode, type MotionMode } from "@/lib/motion";

const QUERIES = ["(prefers-reduced-motion: reduce)", "(pointer: fine) and (hover: hover)", "(min-width: 768px)"];

function subscribe(cb: () => void) {
  const mqs = QUERIES.map((q) => window.matchMedia(q));
  mqs.forEach((m) => m.addEventListener("change", cb));
  return () => mqs.forEach((m) => m.removeEventListener("change", cb));
}

/** Tingkat gerak reaktif ("off" | "lite" | "full"); di server selalu "off" (konten statis). */
export const useMotionMode = (): MotionMode => useSyncExternalStore(subscribe, motionMode, () => "off");
/** true bila pengguna meminta reduced-motion. */
export const useReducedMotion = (): boolean => useMotionMode() === "off";
/** true bila efek penuh berlaku (desktop, pointer halus). */
export const useIsDesktop = (): boolean => useMotionMode() === "full";
