import type { ComponentProps } from "react";

/** Chip pill 36px. Aktif = paper/ink; biasa = garis 1px. */
export function Chip({ active, className = "", ...rest }: { active?: boolean } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`inline-flex h-9 items-center rounded-full px-4 text-sm font-semibold transition
        ${active ? "bg-paper text-ink" : "border border-current/30 hover:border-current"} ${className}`}
      {...rest}
    />
  );
}

/** Tag statis (bukan tombol): pill 32px untuk label teknologi/kategori. */
export function Tag({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex h-8 items-center rounded-full border border-current/30 px-3.5 text-[13px] font-semibold ${className}`}>
      {children}
    </span>
  );
}
