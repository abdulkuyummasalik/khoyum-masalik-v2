"use client";
import { ACCENTS, type AccentKey } from "@/lib/site";

export const ACCENT_LABEL: Record<AccentKey, string> = { signal: "Oranye", volt: "Volt", violet: "Violet", mint: "Mint" };
const EVT = "km-accent-change";

export const getAccent = (): AccentKey => {
  const a = document.documentElement.dataset.accent as AccentKey | undefined;
  return a && a in ACCENTS ? a : "signal";
};

/** Terapkan aksen (atribut data-accent di <html>) dan simpan di localStorage (aman bila storage gagal). */
export function setAccent(key: AccentKey) {
  const html = document.documentElement;
  if (key === "signal") delete html.dataset.accent;
  else html.dataset.accent = key;
  try {
    localStorage.setItem("km-accent", key);
  } catch {
    /* abaikan */
  }
  window.dispatchEvent(new Event(EVT));
}

export const subscribeAccent = (cb: () => void) => {
  window.addEventListener(EVT, cb);
  return () => window.removeEventListener(EVT, cb);
};
