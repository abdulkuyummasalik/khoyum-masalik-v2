"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ACCENT_LABEL, setAccent } from "@/lib/accent";
import { scrollToId, startScroll, stopScroll } from "@/lib/scroll";
import type { MenuItem } from "@/lib/sections";
import { ACCENTS, type AccentKey } from "@/lib/site";

export type PaletteContact = { email: string; socials: { label: string; href: string }[] };
/** Section aktif + halaman daftar yang aktif (dari settings/sections). */
export type PaletteNav = { sections: MenuItem[]; pages: { key: string; label: string; path: string }[] };
type Item = { id: string; group: string; label: string; hint?: string; run: () => void };

/** Isi command palette (combobox ARIA). Dimuat lazy saat pertama dibuka. */
export default function CommandPaletteDialog({ contact, nav: navCfg, onClose }: { contact: PaletteContact; nav: PaletteNav; onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const uid = useId();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);

  const items = useMemo<Item[]>(() => {
    const go = (id: string) => () => {
      if (pathname === "/" && scrollToId(id)) return;
      router.push(`/#${id}`);
    };
    const nav: Item[] = [
      { id: "home", group: "Navigasi", label: "Beranda", run: () => (pathname === "/" ? window.scrollTo({ top: 0, behavior: "smooth" }) : router.push("/")) },
      ...navCfg.sections.map((m) => ({ id: `s-${m.id}`, group: "Navigasi", label: m.label, hint: "Bagian", run: go(m.id) })),
      ...navCfg.pages.map((p) => ({ id: `p-${p.key}`, group: "Halaman", label: p.label, hint: p.path, run: () => router.push(p.path) })),
    ];
    const act: Item[] = [
      {
        id: "copy-email",
        group: "Aksi",
        label: "Salin email",
        hint: contact.email,
        run: async () => {
          try {
            await navigator.clipboard.writeText(contact.email);
            toast.success("Email disalin ke clipboard");
          } catch {
            window.location.href = `mailto:${contact.email}`;
          }
        },
      },
      ...contact.socials.map((s) => ({ id: `ext-${s.label}`, group: "Aksi", label: `Buka ${s.label}`, hint: "Tab baru", run: () => { window.open(s.href, "_blank", "noopener,noreferrer"); } })),
      ...(Object.keys(ACCENTS) as AccentKey[]).map((k) => ({ id: `acc-${k}`, group: "Tampilan", label: `Aksen ${ACCENT_LABEL[k]}`, hint: ACCENTS[k], run: () => setAccent(k) })),
    ];
    return [...nav, ...act];
  }, [contact, navCfg, pathname, router]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? items.filter((i) => `${i.label} ${i.group} ${i.hint ?? ""}`.toLowerCase().includes(s)) : items;
  }, [items, q]);
  const cur = Math.min(active, Math.max(0, shown.length - 1));

  // Fokus, kunci scroll, dan kembalikan fokus saat tutup.
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    stopScroll();
    document.documentElement.style.overflow = "hidden";
    input.current?.focus();
    return () => {
      startScroll();
      document.documentElement.style.overflow = "";
      prev?.focus?.();
    };
  }, []);

  useEffect(() => {
    list.current?.querySelector(`[data-idx="${cur}"]`)?.scrollIntoView({ block: "nearest" });
  }, [cur]);

  const choose = (it: Item | undefined) => {
    if (!it) return;
    onClose();
    // beri waktu dialog menutup (fokus & scroll lock kembali) sebelum aksi navigasi/scroll.
    setTimeout(it.run, 60);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); onClose(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((cur + 1) % Math.max(1, shown.length)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((cur - 1 + shown.length) % Math.max(1, shown.length)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(shown.length - 1); }
    else if (e.key === "Enter") { e.preventDefault(); choose(shown[cur]); }
    else if (e.key === "Tab") e.preventDefault(); // fokus terkunci di kolom cari
  };

  let lastGroup = "";
  return (
    <div className="fixed inset-0 z-[10001] flex items-start justify-center bg-ink/70 p-4 pt-[12vh] backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label="Perintah cepat" className="w-full max-w-xl overflow-hidden rounded-3xl border border-paper/15 bg-ink-2 text-paper shadow-2xl" onKeyDown={onKey}>
        <div className="flex items-center gap-3 border-b border-line px-5">
          <span aria-hidden className="label-mono text-mute">⌘K</span>
          <input
            ref={input}
            role="combobox"
            aria-expanded="true"
            aria-controls={`${uid}-list`}
            aria-activedescendant={shown[cur] ? `${uid}-${shown[cur].id}` : undefined}
            aria-autocomplete="list"
            aria-label="Cari perintah"
            value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            placeholder="Cari bagian, halaman, atau aksi…"
            className="h-14 w-full bg-transparent text-base text-paper placeholder:text-mute focus:outline-none"
          />
          <button type="button" onClick={onClose} aria-label="Tutup" className="label-mono inline-flex h-11 shrink-0 items-center rounded-full px-3 text-mute hover:text-paper">Esc</button>
        </div>
        <ul ref={list} id={`${uid}-list`} role="listbox" aria-label="Hasil" className="max-h-[52vh] overflow-y-auto p-2">
          {shown.length === 0 && <li role="presentation" className="px-4 py-8 text-center text-mute">Tidak ada hasil untuk “{q}”.</li>}
          {shown.map((it, i) => {
            const head = it.group !== lastGroup ? it.group : null;
            lastGroup = it.group;
            return (
              <li key={it.id} role="presentation">
                {head && <p className="label-mono px-3 pb-1 pt-3 text-mute">{head}</p>}
                <div
                  id={`${uid}-${it.id}`}
                  role="option"
                  aria-selected={i === cur}
                  data-idx={i}
                  onMouseMove={() => setActive(i)}
                  onClick={() => choose(it)}
                  className={`flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-xl px-3 py-2 ${i === cur ? "bg-signal text-ink" : ""}`}
                >
                  <span className="font-semibold">{it.label}</span>
                  {it.hint && <span className={`label-mono truncate ${i === cur ? "text-ink" : "text-mute"}`}>{it.hint}</span>}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="label-mono border-t border-line px-5 py-3 text-mute">↑↓ pilih · Enter jalankan · Esc tutup</p>
      </div>
    </div>
  );
}
