"use client";
import { X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button, IconButton, cx } from "./base";
import { Input } from "./fields";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
const stack: symbol[] = [];

/** Perilaku dialog: fokus masuk/kembali, Tab terkurung, Esc menutup dialog teratas, scroll body terkunci. */
function useDialog(open: boolean, onClose: () => void, ref: React.RefObject<HTMLDivElement | null>) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (!open) return;
    const id = Symbol("dialog");
    stack.push(id);
    const prev = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const el = ref.current;
    const first = el?.querySelector<HTMLElement>("[data-autofocus]") ?? el?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? el)?.focus();
    const key = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== id) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close.current();
      } else if (e.key === "Tab" && el) {
        const f = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null);
        if (!f.length) return;
        const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    document.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("keydown", key, true);
      stack.splice(stack.indexOf(id), 1);
      document.body.style.overflow = prevOverflow;
      prev?.focus?.();
    };
  }, [open, ref]);
}

function Overlay({ open, onClose, label, children, side }: { open: boolean; onClose: () => void; label: string; children: ReactNode; side?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useDialog(open, onClose, ref);
  if (!open) return null;
  return (
    <div className={cx("fixed inset-0 z-[60] flex bg-black/65 backdrop-blur-[2px]", side ? "justify-end" : "items-center justify-center p-4")} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={cx(
          "flex max-h-full flex-col bg-ink-2 text-paper shadow-2xl outline-none",
          side ? "h-dvh w-full max-w-2xl border-l border-line" : "w-full max-w-lg rounded-2xl border border-line",
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <Overlay open={open} onClose={onClose} label={title}>
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="text-lg font-bold">{title}</h2>
        <IconButton label="Tutup" onClick={onClose}><X className="size-4" /></IconButton>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
      {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4">{footer}</div>}
    </Overlay>
  );
}

export function Drawer({ open, onClose, title, subtitle, children, footer }: { open: boolean; onClose: () => void; title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <Overlay open={open} onClose={onClose} label={title} side>
      <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold">{title}</h2>
          {subtitle && <p className="mt-0.5 truncate text-xs text-mute">{subtitle}</p>}
        </div>
        <IconButton label="Tutup" onClick={onClose}><X className="size-4" /></IconButton>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
      {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-ink-2 px-5 py-4">{footer}</div>}
    </Overlay>
  );
}

/** Dialog konfirmasi. `typeToConfirm` mewajibkan pengguna mengetik frasa persis sebelum tombol aktif. */
type ConfirmProps = {
  open: boolean; onClose: () => void; onConfirm: () => void; title: string; children?: ReactNode;
  confirmLabel?: string; danger?: boolean; busy?: boolean; typeToConfirm?: string;
};
export function ConfirmDialog(p: ConfirmProps) {
  // Isi dipasang hanya saat terbuka, sehingga isian ketik otomatis kosong setiap kali dibuka.
  return p.open ? <ConfirmInner {...p} /> : null;
}

function ConfirmInner({ open, onClose, onConfirm, title, children, confirmLabel = "Ya, lanjutkan", danger, busy, typeToConfirm }: ConfirmProps) {
  const [typed, setTyped] = useState("");
  const id = useId();
  const ok = !typeToConfirm || typed === typeToConfirm;
  return (
    <Modal
      open={open}
      onClose={() => { if (!busy) onClose(); }}
      title={title}
      footer={
        <>
          <Button onClick={onClose} disabled={busy}>Batal</Button>
          <Button variant={danger ? "danger-solid" : "primary"} onClick={onConfirm} disabled={!ok} loading={busy}>{confirmLabel}</Button>
        </>
      }
    >
      <div className="space-y-3 text-sm text-paper/85">{children}</div>
      {typeToConfirm && (
        <div className="mt-4">
          <label htmlFor={id} className="text-sm text-mute">
            Ketik <strong className="select-all font-mono text-paper">{typeToConfirm}</strong> untuk melanjutkan:
          </label>
          <Input id={id} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" spellCheck={false} className="mt-2 font-mono" data-autofocus />
        </div>
      )}
    </Modal>
  );
}
