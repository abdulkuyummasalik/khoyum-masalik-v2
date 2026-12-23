"use client";
import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

type Variant = "primary" | "secondary" | "ghost" | "danger" | "danger-solid";
const VARIANT: Record<Variant, string> = {
  primary: "bg-signal text-ink hover:brightness-110 font-semibold",
  secondary: "border border-line bg-ink-2 text-paper hover:border-mute/60 hover:bg-white/5",
  ghost: "text-paper/80 hover:bg-white/5 hover:text-paper",
  danger: "border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20",
  "danger-solid": "bg-red-500 text-white hover:bg-red-400 font-semibold",
};

export function Button({
  variant = "secondary", size = "md", loading, icon, children, className, disabled, type = "button", ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md"; loading?: boolean; icon?: ReactNode }) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm transition disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "h-9 px-3" : "h-10 px-4",
        VARIANT[variant],
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
}

export function IconButton({ label, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx("inline-grid size-9 shrink-0 place-items-center rounded-lg text-paper/70 transition hover:bg-white/8 hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent", className)}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: "active" | "neutral" | "warn"; children: ReactNode }) {
  const t = {
    active: "bg-signal/15 text-signal border-signal/30",
    neutral: "bg-white/5 text-mute border-line",
    warn: "bg-amber-400/10 text-amber-300 border-amber-400/30",
  }[tone];
  return <span className={cx("inline-flex h-6 items-center rounded-full border px-2.5 font-mono text-[11px] uppercase tracking-wide", t)}>{children}</span>;
}

export function StatusBadge({ published }: { published: boolean }) {
  return <Badge tone={published ? "active" : "neutral"}>{published ? "Aktif" : "Draf"}</Badge>;
}

export function Switch({ checked, onChange, label, disabled, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; id?: string }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "border-signal bg-signal" : "border-line bg-ink",
      )}
    >
      <span className={cx("inline-block size-4 rounded-full transition-transform", checked ? "translate-x-[22px] bg-ink" : "translate-x-[3px] bg-mute")} />
    </button>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("rounded-xl border border-line bg-ink-2", className)}>{children}</div>;
}

export function PageHeader({ title, desc, actions }: { title: string; desc?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold tracking-tight md:text-[28px]">{title}</h1>
        {desc && <p className="mt-1 max-w-2xl text-sm text-mute">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, desc, action }: { icon?: ReactNode; title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="grid place-items-center rounded-xl border border-dashed border-line px-6 py-14 text-center">
      {icon && <div className="mb-3 grid size-12 place-items-center rounded-full bg-white/5 text-mute">{icon}</div>}
      <p className="font-semibold">{title}</p>
      {desc && <p className="mt-1 max-w-sm text-sm text-mute">{desc}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cx("animate-pulse rounded-lg bg-white/6", className)} />;
}

export function Notice({ tone = "info", title, children }: { tone?: "info" | "warn" | "danger"; title?: string; children?: ReactNode }) {
  const t = {
    info: "border-line bg-white/4",
    warn: "border-amber-400/30 bg-amber-400/8",
    danger: "border-red-500/40 bg-red-500/10",
  }[tone];
  return (
    <div role={tone === "danger" ? "alert" : "note"} className={cx("rounded-xl border p-4 text-sm", t)}>
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={cx("text-paper/80", title && "mt-1")}>{children}</div>}
    </div>
  );
}
