"use client";
// Kerangka admin: sidebar (ikon + label, bisa diciutkan; drawer di mobile), topbar (judul, Lihat situs, akun).
import { signOut } from "firebase/auth";
import { ExternalLink, LogOut, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { auth } from "@/lib/firebase-auth";
import { NAV, titleFor } from "./nav";
import { cx, IconButton } from "./ui/base";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const drawer = useRef<HTMLElement>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setCollapsed(localStorage.getItem("km-admin-collapsed") === "1");
      setEmail(auth?.currentUser?.email ?? null);
    }, 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    const t = setTimeout(() => setMobileOpen(false), 0);
    return () => clearTimeout(t);
  }, [pathname]);
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    drawer.current?.querySelector<HTMLElement>("a")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const toggle = () => {
    setCollapsed((c) => {
      localStorage.setItem("km-admin-collapsed", c ? "0" : "1");
      return !c;
    });
  };
  const logout = async () => {
    try {
      await signOut(auth);
      router.replace("/login");
    } catch {
      toast.error("Gagal keluar. Coba lagi.");
    }
  };

  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
  const title = titleFor(pathname);

  const nav = (compact: boolean) => (
    <nav aria-label="Menu admin" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {NAV.map((g) => {
        const items = g.items.filter((i) => !i.hidden);
        if (!items.length) return null;
        return (
          <div key={g.title}>
            {!compact && <p className="mb-1.5 px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-mute">{g.title}</p>}
            <ul className="space-y-0.5">
              {items.map((it) => {
                const on = isActive(it.href, it.exact);
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      aria-current={on ? "page" : undefined}
                      title={compact ? it.label : undefined}
                      className={cx(
                        "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition",
                        compact && "justify-center px-0",
                        on ? "bg-signal/12 text-signal" : "text-paper/75 hover:bg-white/5 hover:text-paper",
                      )}
                    >
                      <it.icon className="size-[18px] shrink-0" aria-hidden />
                      <span className={cx(compact && "sr-only")}>{it.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      <a href="#admin-main" className="sr-only z-[70] rounded-lg bg-signal px-4 py-2 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Lewati ke konten</a>

      {/* Sidebar desktop */}
      <aside className={cx("sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-ink-2 transition-[width] md:flex", collapsed ? "w-[72px]" : "w-64")}>
        <div className={cx("flex h-16 items-center border-b border-line", collapsed ? "justify-center" : "gap-2.5 px-5")}>
          <span className="grid size-8 place-items-center rounded-lg bg-signal font-mono text-sm font-bold text-ink" aria-hidden>K</span>
          {!collapsed && <span className="font-extrabold tracking-tight">Admin Khoyum</span>}
        </div>
        {nav(collapsed)}
        <div className="border-t border-line p-3">
          <button
            type="button"
            onClick={toggle}
            aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            className={cx("flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm text-mute transition hover:bg-white/5 hover:text-paper", collapsed && "justify-center px-0")}
          >
            {collapsed ? <PanelLeftOpen className="size-[18px]" aria-hidden /> : <PanelLeftClose className="size-[18px]" aria-hidden />}
            {!collapsed && "Ciutkan"}
          </button>
        </div>
      </aside>

      {/* Drawer mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden" onMouseDown={(e) => e.target === e.currentTarget && setMobileOpen(false)}>
          <div className="absolute inset-0 bg-black/65" aria-hidden onClick={() => setMobileOpen(false)} />
          <aside ref={drawer} role="dialog" aria-modal="true" aria-label="Menu admin" className="relative flex h-full w-72 max-w-[85vw] flex-col border-r border-line bg-ink-2">
            <div className="flex h-16 items-center justify-between border-b border-line px-5">
              <span className="font-extrabold tracking-tight">Admin Khoyum</span>
              <IconButton label="Tutup menu" onClick={() => setMobileOpen(false)}><X className="size-4" /></IconButton>
            </div>
            {nav(false)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-ink/85 px-4 backdrop-blur md:px-8">
          <IconButton label="Buka menu" className="md:hidden" onClick={() => setMobileOpen(true)}><Menu className="size-5" /></IconButton>
          <p className="min-w-0 flex-1 truncate font-mono text-xs uppercase tracking-[0.14em] text-mute" aria-live="polite">{title}</p>
          <Link href="/" target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-sm font-semibold hover:bg-white/5">
            <ExternalLink className="size-4" aria-hidden /> <span className="hidden sm:inline">Lihat situs</span><span className="sr-only sm:hidden">Lihat situs</span>
          </Link>
          <div className="flex items-center gap-2 border-l border-line pl-3">
            {email && <span className="hidden max-w-[200px] truncate text-xs text-mute lg:inline" title={email}>{email}</span>}
            <IconButton label="Keluar" onClick={logout}><LogOut className="size-[18px]" /></IconButton>
          </div>
        </header>
        <main id="admin-main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
