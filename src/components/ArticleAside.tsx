"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { scrollToId } from "@/lib/scroll";

/** Daftar isi sticky (item aktif bergaris signal), dibuat dari heading artikel. Disembunyikan di HP. */
export function Toc({ items }: { items: { id: string; text: string }[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) setActive(vis.target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);
  if (!items.length) return null;
  return (
    <nav aria-label="Daftar isi" className="sticky top-28 hidden lg:block">
      <p className="label-mono text-paper-mute">Daftar isi</p>
      <ol className="mt-4 space-y-1">
        {items.map((it) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              onClick={(e) => { if (scrollToId(it.id)) e.preventDefault(); }}
              aria-current={active === it.id ? "location" : undefined}
              className={`flex min-h-11 items-center border-l-2 pl-4 text-sm font-semibold leading-snug transition-colors ${active === it.id ? "border-signal text-ink" : "border-paper-line text-paper-mute hover:text-ink"}`}
            >
              {it.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Kolom Bagikan: WhatsApp, LinkedIn, salin tautan (+ toast). */
export function Share({ url, title, className = "" }: { url: string; title: string; className?: string }) {
  const btn = "inline-flex min-h-11 items-center justify-center rounded-full border border-ink/30 px-5 text-sm font-semibold transition hover:bg-ink hover:text-paper";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Tautan disalin");
    } catch {
      toast.error("Gagal menyalin tautan");
    }
  };
  return (
    <div className={className}>
      <p className="label-mono text-paper-mute">Bagikan</p>
      <div className="mt-4 flex flex-wrap gap-2 lg:flex-col lg:items-stretch">
        <a className={btn} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}>WhatsApp</a>
        <a className={btn} target="_blank" rel="noopener noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}>LinkedIn</a>
        <button type="button" onClick={copy} className={btn}>Salin tautan</button>
      </div>
    </div>
  );
}
