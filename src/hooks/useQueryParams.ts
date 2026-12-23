"use client";
import { useCallback, useSyncExternalStore } from "react";

const EVT = "km-search-change";
const subscribe = (cb: () => void) => {
  window.addEventListener(EVT, cb);
  window.addEventListener("popstate", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("popstate", cb);
  };
};

/**
 * Baca/tulis query string tanpa Suspense atau re-render server: server selalu memakai nilai default,
 * klien membaca `location.search` setelah hidrasi. Pembaruan lewat history.replaceState (URL bisa dibagikan).
 */
export function useQueryParams() {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const params = new URLSearchParams(search);
  const set = useCallback((patch: Record<string, string | null>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
    window.dispatchEvent(new Event(EVT));
  }, []);
  return { get: (k: string) => params.get(k), set };
}
