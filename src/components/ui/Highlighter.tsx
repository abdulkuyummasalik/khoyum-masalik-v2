import type { ReactNode } from "react";

/** Blok warna di belakang satu kata. Teks selalu ink (kontras di atas signal). */
export function Highlighter({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-block bg-signal px-[0.18em] text-ink ${className}`}>{children}</span>
  );
}
