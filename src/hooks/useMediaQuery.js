import { useSyncExternalStore } from "react";

// Subscribe ke media query; aman untuk SSR/non-browser (default false).
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof window === "undefined" || !window.matchMedia) return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () =>
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia(query).matches
        : false,
    () => false,
  );
}

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
// Layar kecil atau perangkat dengan pointer utama touch
export const SMALL_OR_TOUCH_QUERY = "(max-width: 767px), (pointer: coarse)";

export const usePrefersReducedMotion = () => useMediaQuery(REDUCED_MOTION_QUERY);

// Pembacaan sinkron (di luar render/efek)
export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia &&
  window.matchMedia(REDUCED_MOTION_QUERY).matches;
