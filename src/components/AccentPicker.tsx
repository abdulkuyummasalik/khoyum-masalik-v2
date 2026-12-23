"use client";
import { useSyncExternalStore } from "react";
import { ACCENT_LABEL, getAccent, setAccent, subscribeAccent } from "@/lib/accent";
import { ACCENTS, type AccentKey } from "@/lib/site";

/** Pemilih aksen 4 warna: tersimpan di localStorage, diterapkan tanpa flash (lihat skrip di <head>). */
export function AccentPicker({ tone = "dark", className = "" }: { tone?: "dark" | "signal"; className?: string }) {
  const current = useSyncExternalStore(subscribeAccent, getAccent, () => "signal" as AccentKey);
  const ring = tone === "signal" ? "ring-ink" : "ring-paper";
  return (
    <div className={className} role="group" aria-label="Pilih warna aksen">
      <p className="label-mono mb-3">Warna aksen</p>
      <ul className="flex gap-3">
        {(Object.keys(ACCENTS) as AccentKey[]).map((k) => (
          <li key={k}>
            <button
              type="button"
              onClick={() => setAccent(k)}
              aria-pressed={current === k}
              aria-label={`Aksen ${ACCENT_LABEL[k]}`}
              title={ACCENT_LABEL[k]}
              className={`grid h-11 w-11 place-items-center rounded-full ring-2 ring-offset-2 transition ${
                tone === "signal" ? "ring-offset-signal" : "ring-offset-ink"
              } ${current === k ? ring : "ring-transparent hover:ring-current/40"}`}
            >
              <span aria-hidden className={`h-7 w-7 rounded-full border ${tone === "signal" ? "border-ink/70" : "border-black/20"}`} style={{ background: ACCENTS[k] }} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
