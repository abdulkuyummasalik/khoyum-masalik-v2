"use client";
import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";

const fmt = () =>
  new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: SITE.timezone })
    .format(new Date())
    .replace(".", ":");

/** Jam live Asia/Jakarta (diperbarui tiap 15 detik). Render awal "--:--" agar hidrasi konsisten. */
export function Clock({ dot = true, className = "" }: { dot?: boolean; className?: string }) {
  const [t, setT] = useState("--:--");
  useEffect(() => {
    const tick = () => setT(fmt());
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className={`label-mono inline-flex items-center gap-2 ${className}`}>
      {dot && <span className="h-2 w-2 rounded-full bg-volt" aria-hidden />}
      <time>{t} WIB</time>
    </span>
  );
}
