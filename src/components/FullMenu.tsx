"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { AccentPicker } from "@/components/AccentPicker";
import { Clock } from "@/components/Clock";
import { scrollToId, startScroll, stopScroll } from "@/lib/scroll";
import type { MenuItem } from "@/lib/sections";

export type MenuContact = { email: string; phone: string | null; socials: { label: string; href: string }[] };

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Menu layar penuh: panel clip-path dari atas, item stagger, Esc menutup, fokus terkunci, scroll body terkunci. */
export function FullMenu({
  open,
  onClose,
  active,
  contact,
  items,
}: {
  open: boolean;
  onClose: () => void;
  active: string;
  contact: MenuContact;
  items: MenuItem[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const root = ref.current;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    stopScroll();
    const t = setTimeout(() => root?.querySelector<HTMLElement>(FOCUSABLE)?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !root) return;
      const els = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      startScroll();
      prevFocus?.focus?.();
    };
  }, [open, onClose]);

  return (
    <div
      ref={ref}
      id="menu-penuh"
      role="dialog"
      aria-modal="true"
      aria-label="Menu navigasi"
      aria-hidden={!open}
      inert={!open}
      className="fixed inset-0 z-[90] overflow-y-auto bg-ink text-paper transition-[clip-path] duration-700 ease-[cubic-bezier(.76,0,.24,1)]"
      style={{ clipPath: open ? "inset(0 0 0 0)" : "inset(0 0 100% 0)" }}
    >
      <div className="container-km flex min-h-full flex-col py-6 md:py-8">
        <div className="flex items-center justify-between">
          <span className="label-mono text-mute">Menu</span>
          <button
            type="button"
            onClick={onClose}
            className="label-mono inline-flex h-11 items-center gap-2 rounded-full border border-paper/25 px-5 hover:border-paper"
          >
            Tutup <span aria-hidden>✕</span>
          </button>
        </div>

        <div className="grid flex-1 gap-12 py-10 md:grid-cols-[1.8fr_1fr] md:gap-16 md:py-14">
          <nav aria-label="Menu utama">
            <ul className="grid gap-x-10 sm:grid-cols-2">
              {items.map((it, i) => {
                const isActive = active === it.id;
                return (
                  <li
                    key={it.id}
                    className="border-b border-line transition duration-500"
                    style={{
                      opacity: open ? 1 : 0,
                      transform: open ? "none" : "translateY(24px)",
                      transitionDelay: open ? `${250 + i * 60}ms` : "0ms",
                    }}
                  >
                    <Link
                      href={`/#${it.id}`}
                      onClick={(e) => {
                        onClose();
                        if (pathname === "/") {
                          e.preventDefault();
                          setTimeout(() => scrollToId(it.id), 350);
                        }
                      }}
                      className={`group flex min-h-11 items-center gap-4 py-3 ${isActive ? "text-signal" : "hover:text-signal"}`}
                    >
                      <span className="label-mono w-8 text-mute">{String(i + 1).padStart(2, "0")}</span>
                      <span className="font-display text-[clamp(2.25rem,4.8vw,84px)]">{it.label}</span>
                      <span aria-hidden className={`ml-auto text-3xl transition ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                        →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div
            className="flex flex-col gap-8 text-[15px] transition duration-500"
            style={{ opacity: open ? 1 : 0, transitionDelay: open ? "650ms" : "0ms" }}
          >
            <div>
              <p className="label-mono mb-2 text-mute">Email</p>
              <a href={`mailto:${contact.email}`} className="inline-flex min-h-11 items-center break-all text-lg underline decoration-signal underline-offset-4">
                {contact.email}
              </a>
            </div>
            {contact.phone && (
              <div>
                <p className="label-mono mb-2 text-mute">Telepon</p>
                <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-11 items-center text-lg">{contact.phone}</a>
              </div>
            )}
            <div>
              <p className="label-mono mb-2 text-mute">Sosial</p>
              <ul className="flex flex-wrap gap-2">
                {contact.socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center rounded-full border border-paper/25 px-5 hover:border-signal hover:text-signal"
                    >
                      {s.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label-mono mb-2 text-mute">Waktu setempat</p>
              <Clock className="text-base" />
            </div>
            <AccentPicker />
            <button
              type="button"
              onClick={() => {
                onClose();
                setTimeout(() => window.dispatchEvent(new Event("km:palette")), 450);
              }}
              className="label-mono inline-flex h-11 w-fit items-center gap-3 rounded-full border border-paper/25 px-5 text-mute hover:border-signal hover:text-signal"
            >
              Perintah cepat <kbd className="rounded border border-paper/30 px-2 py-0.5">Ctrl K</kbd>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
