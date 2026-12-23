"use client";
import { ImagePlus, Plus, Trash2, Upload, X } from "lucide-react";
import { useId, useRef, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cloudinaryReady, IMAGE_TYPES, MAX_IMAGE_MB, uploadImage, validateImageFile } from "../lib/upload";
import { Button, IconButton, cx } from "./base";

const CONTROL =
  "w-full rounded-lg border border-line bg-ink text-sm text-paper placeholder:text-mute/70 outline-none transition focus:border-signal focus-visible:ring-2 focus-visible:ring-signal/30 disabled:opacity-50 aria-[invalid=true]:border-red-400";

export function Input({ className, ...p }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cx(CONTROL, "h-10 px-3", className)} {...p} />;
}
export function Textarea({ className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cx(CONTROL, "min-h-20 resize-y px-3 py-2.5 leading-relaxed", className)} {...p} />;
}
export function Select({ className, children, ...p }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cx(CONTROL, "h-10 px-2.5", className)} {...p}>{children}</select>;
}

/** Label + kontrol + bantuan + pesan galat (aria-describedby). `children` menerima id/aria untuk kontrol. */
export function FormField({
  label, error, help, count, max, required, half, children, htmlFor,
}: {
  label: string; error?: string; help?: string; count?: number; max?: number; required?: boolean; half?: boolean;
  children: (a: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => ReactNode; htmlFor?: string;
}) {
  const uid = useId();
  const id = htmlFor ?? uid;
  const desc = [help ? `${id}-h` : "", error ? `${id}-e` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cx("min-w-0", half ? "col-span-2 sm:col-span-1" : "col-span-2")} data-field-error={error ? "1" : undefined}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
          {required && <span className="ml-0.5 text-signal" aria-hidden> *</span>}
        </label>
        {max && count !== undefined && count > max * 0.8 && <span className={cx("font-mono text-[11px]", count > max ? "text-red-400" : "text-mute")}>{count}/{max}</span>}
      </div>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": desc })}
      {help && <p id={`${id}-h`} className="mt-1.5 text-xs text-mute">{help}</p>}
      {error && <p id={`${id}-e`} role="alert" className="mt-1.5 text-xs font-semibold text-red-400">{error}</p>}
    </div>
  );
}

export function TagInput({ value, onChange, id, placeholder = "Ketik lalu Enter", ...aria }: { value: string[]; onChange: (v: string[]) => void; id?: string; placeholder?: string } & Record<string, unknown>) {
  const [text, setText] = useState("");
  const add = (raw: string) => {
    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    onChange([...new Set([...value, ...parts])].slice(0, 20));
    setText("");
  };
  return (
    <div className={cx(CONTROL, "flex min-h-10 flex-wrap items-center gap-1.5 px-2 py-1.5 focus-within:border-signal")}>
      {value.map((t) => (
        <span key={t} className="inline-flex items-center gap-1 rounded-md bg-white/8 py-1 pl-2 pr-1 text-xs">
          {t}
          <button type="button" aria-label={`Hapus ${t}`} onClick={() => onChange(value.filter((x) => x !== t))} className="grid size-5 place-items-center rounded hover:bg-white/10">
            <X className="size-3" aria-hidden />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={text}
        placeholder={value.length ? "" : placeholder}
        onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") { e.preventDefault(); add(text); }
          else if (e.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={() => add(text)}
        className="min-w-24 flex-1 bg-transparent px-1 py-1 text-sm outline-none placeholder:text-mute/70"
        {...aria}
      />
    </div>
  );
}

/** Textarea yang menyimpan array baris/paragraf. Teks mentah dijaga lokal supaya Enter tidak "tertelan". */
export function ListArea({ value, onChange, mode, rows = 5, id, ...aria }: { value: string[]; onChange: (v: string[]) => void; mode: "lines" | "paragraphs"; rows?: number; id?: string } & Record<string, unknown>) {
  const sep = mode === "lines" ? "\n" : "\n\n";
  const [raw, setRaw] = useState(() => value.join(sep));
  return (
    <Textarea
      id={id}
      rows={rows}
      value={raw}
      onChange={(e) => {
        setRaw(e.target.value);
        onChange(e.target.value.split(mode === "lines" ? /\n/ : /\n\s*\n/).map((s) => s.trim()).filter(Boolean));
      }}
      {...aria}
    />
  );
}

/** Satu gambar: pratinjau, unggah (Cloudinary, dengan batas tipe/ukuran), tempel URL, hapus. */
export function ImageField({ value, onChange, folder, id, compact }: { value: string; onChange: (v: string) => void; folder: string; id?: string; compact?: boolean }) {
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [broken, setBroken] = useState(false);
  const [showUrl, setShowUrl] = useState(false);

  const pick = async (f?: File) => {
    if (!f) return;
    setErr("");
    const bad = validateImageFile(f);
    if (bad) return setErr(bad);
    setBusy(true);
    try {
      onChange(await uploadImage(f, folder));
      setBroken(false);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal mengunggah gambar.");
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className={cx("flex gap-3", compact ? "items-center" : "items-start")}>
        <div className={cx("grid shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-ink", compact ? "size-14" : "size-24")}>
          {value && !broken ? (
            <img src={value} alt="Pratinjau" onError={() => setBroken(true)} onLoad={() => setBroken(false)} className="size-full object-cover" />
          ) : (
            <ImagePlus className="size-6 text-mute" aria-hidden />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <input ref={file} type="file" accept={IMAGE_TYPES.join(",")} className="sr-only" tabIndex={-1} aria-label="Pilih file gambar" onChange={(e) => pick(e.target.files?.[0])} />
          <Button size="sm" loading={busy} icon={<Upload className="size-4" />} onClick={() => file.current?.click()}>{value ? "Ganti" : "Unggah"}</Button>
          <Button size="sm" variant="ghost" onClick={() => setShowUrl((s) => !s)}>{showUrl ? "Sembunyikan URL" : "Tempel URL"}</Button>
          {value && <Button size="sm" variant="ghost" icon={<Trash2 className="size-4" />} onClick={() => { onChange(""); setErr(""); }}>Hapus</Button>}
          {!compact && <p className="basis-full text-xs text-mute">JPG/PNG/WebP/GIF/AVIF, maks {MAX_IMAGE_MB} MB.{!cloudinaryReady() && " Unggah belum aktif (Cloudinary belum diatur); tempel URL."}</p>}
        </div>
      </div>
      {(showUrl || (broken && value)) && (
        <Input id={id} value={value} onChange={(e) => { onChange(e.target.value); setBroken(false); }} placeholder="https://…" inputMode="url" aria-label="URL gambar" />
      )}
      {broken && value && <p role="alert" className="text-xs text-amber-300">Gambar tidak bisa dimuat dari URL ini.</p>}
      {err && <p role="alert" className="text-xs font-semibold text-red-400">{err}</p>}
    </div>
  );
}

export function ImagesField({ value, onChange, folder, max = 8 }: { value: string[]; onChange: (v: string[]) => void; folder: string; max?: number }) {
  return (
    <div className="space-y-3">
      {value.map((u, i) => (
        <div key={i} className="flex items-start gap-2 rounded-lg border border-line p-2.5">
          <div className="min-w-0 flex-1">
            <ImageField compact value={u} folder={folder} onChange={(v) => onChange(value.map((x, k) => (k === i ? v : x)))} />
          </div>
          <IconButton label={`Hapus gambar ${i + 1}`} onClick={() => onChange(value.filter((_, k) => k !== i))}><Trash2 className="size-4" /></IconButton>
        </div>
      ))}
      {value.length < max && <Button size="sm" icon={<Plus className="size-4" />} onClick={() => onChange([...value, ""])}>Tambah gambar</Button>}
    </div>
  );
}
