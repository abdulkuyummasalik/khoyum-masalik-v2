"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Clock } from "@/components/Clock";
import { FullMenu, type MenuContact } from "@/components/FullMenu";
import { scrollToId } from "@/lib/scroll";
import type { MenuItem } from "@/lib/sections";

/** Navbar melayang: pill 960px, link bernomor (aktif mengikuti section), jam live, progress scroll, auto-hide. */
export function Navbar({ contact, ctaHref, links, menu }: { contact: MenuContact; ctaHref: string; links: MenuItem[]; menu: MenuItem[] }) {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("");
  const bar = useRef<HTMLDivElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // Sembunyi saat scroll turun, muncul saat scroll naik; progress via transform (tanpa re-render).
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      const dy = y - last;
      if (y < 80) setHidden(false);
      else if (dy > 6) setHidden(true);
      else if (dy < -6) setHidden(false);
      if (Math.abs(dy) > 6) last = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Link aktif mengikuti section yang terlihat.
  useEffect(() => {
    if (pathname !== "/") return;
    const els = menu.map((m) => document.getElementById(m.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname, menu]);

  const go = (e: React.MouseEvent, id: string) => {
    if (pathname === "/" && scrollToId(id)) e.preventDefault();
  };

  const shown = !hidden || menuOpen;

  return (
    <>
      <header
        className="fixed left-1/2 top-3 z-[80] w-[calc(100%-1.5rem)] max-w-[960px] transition-transform duration-500 ease-out md:top-4"
        style={{ transform: `translate(-50%, ${shown ? "0" : "-150%"})` }}
      >
        <div className="relative flex h-14 items-center gap-2 overflow-hidden rounded-full border border-paper/12 bg-ink-2/70 pl-2 pr-2 backdrop-blur-[14px] md:h-16 md:gap-4 md:pl-3">
          <Link href="/" aria-label="Khoyum Masalik, beranda" className="group flex min-h-11 items-center gap-2.5 rounded-full pr-2">
            <span className="km-logo relative grid h-10 w-10 shrink-0 place-items-center rounded-full">
              <Image src="/logo-face.webp" alt="" width={40} height={40} sizes="40px" loading="eager" className="h-10 w-10 rounded-full bg-signal object-cover" />
              <span aria-hidden className="absolute -bottom-px -right-px h-3 w-3 rounded-full border-2 border-ink-2 bg-volt" />
            </span>
            <span className="sr-only font-semibold lg:not-sr-only">Khoyum</span>
          </Link>

          <nav aria-label="Navigasi utama" className="mx-auto hidden md:block">
            <ul className="flex items-center gap-1">
              {links.map((l, i) => {
                const on = active === l.id;
                return (
                  <li key={l.id}>
                    <Link
                      href={`/#${l.id}`}
                      onClick={(e) => go(e, l.id)}
                      aria-current={on ? "location" : undefined}
                      className={`flex h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold transition lg:px-4 ${
                        on ? "bg-paper text-ink" : "text-paper/80 hover:text-paper"
                      }`}
                    >
                      <span className="label-mono text-[10px] opacity-60">{String(i + 1).padStart(2, "0")}</span>
                      {l.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <span className="ml-auto hidden lg:inline-flex md:ml-0"><Clock className="text-paper/80" /></span>

          <Link
            href={ctaHref}
            data-magnetic
            className="hidden h-11 items-center rounded-full bg-signal px-5 text-sm font-semibold text-ink transition hover:brightness-110 md:inline-flex"
          >
            Ayo ngobrol
          </Link>

          <button
            ref={menuBtn}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-controls="menu-penuh"
            aria-label="Buka menu"
            className="ml-auto flex h-11 items-center gap-2 rounded-full border border-paper/25 px-4 text-sm font-semibold hover:border-paper md:ml-0 md:w-11 md:justify-center md:px-0"
          >
            <span className="md:hidden">Menu</span>
            <span aria-hidden className="flex flex-col gap-[5px]">
              <span className="block h-0.5 w-5 bg-current" />
              <span className="block h-0.5 w-5 bg-current" />
            </span>
          </button>

          <div className="pointer-events-none absolute inset-x-6 bottom-0 h-[2px] bg-paper/10" aria-hidden>
            <div ref={bar} className="h-full origin-left bg-signal" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </header>

      <FullMenu open={menuOpen} onClose={closeMenu} active={active} contact={contact} items={menu} />
    </>
  );
}
