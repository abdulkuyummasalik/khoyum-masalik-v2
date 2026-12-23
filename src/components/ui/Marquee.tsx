import type { ReactNode } from "react";

/** Marquee CSS murni: dua grup identik, geser 0 → -50%. Berhenti di reduced-motion (lihat globals.css). */
export function Marquee({
  children,
  duration = 36,
  reverse = false,
  className = "",
}: {
  children: ReactNode;
  duration?: number;
  reverse?: boolean;
  className?: string;
}) {
  const group = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {children}
    </div>
  );
  return (
    <div className={`km-marquee overflow-hidden ${className}`} data-reverse={reverse} role="presentation">
      <div className="km-marquee-track" style={{ ["--marquee-duration" as string]: `${duration}s` }}>
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
}
