"use client";
import { ExternalLink, Wand2 } from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { parseArticle } from "@/lib/article";
import { uniqueSlug } from "@/lib/collections";
import { fromIdDate, toIdDate } from "@/lib/id-date";
import { useAdminData, type Row } from "../lib/adapter";
import { cleanValues, firstErrorKey, initialValues, isDirty, MAX_RESULTS, nextOrder, paletteSwatches, validate, type Errors, type Values } from "../lib/form";
import type { CollectionConfig, Field } from "../lib/schema";
import { syncSite } from "../lib/sync";
import { Button, Switch, cx } from "../ui/base";
import { ConfirmDialog, Drawer } from "../ui/dialogs";
import { FormField, ImageField, ImagesField, Input, ListArea, Select, TagInput, Textarea } from "../ui/fields";

const str = (v: unknown) => (typeof v === "string" ? v : "");
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

function ArticlePreview({ text }: { text: string }) {
  const blocks = parseArticle(text);
  if (!blocks.length) return <p className="text-sm text-mute">Belum ada isi untuk dipratinjau.</p>;
  return (
    <div className="space-y-3 text-sm leading-relaxed text-paper/90">
      {blocks.map((b, i) =>
        b.t === "h2" ? <h4 key={i} className="pt-2 text-lg font-bold">{b.text}</h4>
        : b.t === "h3" ? <h5 key={i} className="pt-1 font-bold">{b.text}</h5>
        : b.t === "quote" ? <blockquote key={i} className="border-l-2 border-signal pl-3 italic text-paper/80">{b.text}</blockquote>
        : b.t === "code" ? <pre key={i} className="overflow-x-auto rounded-lg bg-ink p-3 font-mono text-xs">{b.text}</pre>
        : b.t === "list" ? (b.ordered ? <ol key={i} className="list-decimal pl-5">{b.items.map((x, k) => <li key={k}>{x}</li>)}</ol> : <ul key={i} className="list-disc pl-5">{b.items.map((x, k) => <li key={k}>{x}</li>)}</ul>)
        : <p key={i}>{b.text}</p>,
      )}
    </div>
  );
}

function ContentEditor({ value, onChange, rows, aria }: { value: string; onChange: (v: string) => void; rows: number; aria: Record<string, unknown> }) {
  const [tab, setTab] = useState<"write" | "preview">("write");
  return (
    <div>
      <div className="mb-2 flex gap-1" role="tablist" aria-label="Mode isi">
        {(["write", "preview"] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={cx("h-8 rounded-md px-3 text-xs font-semibold transition", tab === t ? "bg-white/10 text-paper" : "text-mute hover:text-paper")}>
            {t === "write" ? "Tulis" : "Pratinjau"}
          </button>
        ))}
      </div>
      {tab === "write" ? (
        <Textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} className="font-mono text-[13px]" {...aria} />
      ) : (
        <div className="min-h-40 rounded-lg border border-line bg-ink p-4"><ArticlePreview text={value} /></div>
      )}
      <details className="mt-2 text-xs text-mute">
        <summary className="cursor-pointer select-none font-semibold text-paper/80">Penanda yang didukung</summary>
        <ul className="mt-2 space-y-1 font-mono">
          <li><code>## Judul bagian</code> · <code>### Sub-judul</code></li>
          <li><code>&gt; kutipan</code></li>
          <li><code>- butir</code> atau <code>1. butir</code> (daftar)</li>
          <li><code>```</code> di awal dan akhir untuk blok kode</li>
          <li>Baris kosong memisahkan paragraf.</li>
        </ul>
      </details>
    </div>
  );
}

export function ContentForm({
  cfg, row, rows, open, onClose, onSaved,
}: {
  cfg: CollectionConfig; row: Row | null; rows: Row[]; open: boolean; onClose: () => void; onSaved: (r: Row) => void;
}) {
  const data = useAdminData();
  const isNew = !row;
  const base = useMemo(() => {
    const v = initialValues(cfg, row);
    if (isNew && cfg.hasOrder) v.order = nextOrder(rows);
    return v;
  }, [cfg, row, rows, isNew]);
  const [values, setValues] = useState<Values>(base);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [askDiscard, setAskDiscard] = useState(false);
  const slugTouched = useRef(!!row?.slug);
  const body = useRef<HTMLDivElement>(null);
  const uid = useId();
  const dirty = isDirty(values, base);

  useEffect(() => {
    if (!open || !dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [open, dirty]);

  const set = (key: string, v: unknown) => {
    setValues((p) => ({ ...p, [key]: v }));
    if (errors[key]) setErrors((e) => { const n = { ...e }; delete n[key]; return n; });
  };
  const takenSlugs = useMemo(() => rows.filter((r) => r.id !== row?.id).map((r) => str(r.slug)).filter(Boolean), [rows, row]);
  const hasSlug = cfg.fields.some((f) => f.type === "slug");

  const setTitle = (key: string, v: string) => {
    setValues((p) => ({ ...p, [key]: v, ...(hasSlug && !slugTouched.current ? { slug: uniqueSlug(v, takenSlugs) } : {}) }));
    if (errors[key] || errors.slug) setErrors((e) => { const n = { ...e }; delete n[key]; delete n.slug; return n; });
  };

  const requestClose = () => (dirty && !busy ? setAskDiscard(true) : onClose());

  const save = async () => {
    const cleaned = cleanValues(cfg, values);
    const errs = validate(cfg, cleaned, { rows: rows.map((r) => ({ id: r.id, slug: str(r.slug) })), selfId: row?.id });
    setErrors(errs);
    const bad = firstErrorKey(cfg.fields, errs);
    if (bad) {
      toast.error("Periksa kembali isian yang ditandai.");
      requestAnimationFrame(() => {
        const el = body.current?.querySelector<HTMLElement>("[data-field-error]");
        el?.scrollIntoView({ block: "center", behavior: "smooth" });
        el?.querySelector<HTMLElement>("input,textarea,select,button[role=switch]")?.focus({ preventScroll: true });
      });
      return;
    }
    setBusy(true);
    try {
      let id = row?.id;
      if (!id) {
        id = cfg.idFromSlug && cleaned.slug && !rows.some((r) => r.id === cleaned.slug) ? String(cleaned.slug) : data.newId(cfg.key);
        if (cfg.hasOrder && cleaned.order === undefined) cleaned.order = nextOrder(rows);
      }
      const now = Date.now();
      const payload = { ...cleaned, updatedAt: now, ...(isNew ? { createdAt: now } : {}) };
      await data.set(`${cfg.key}/${id}`, payload, true);
      if (cfg.exclusive && cleaned[cfg.exclusive] === true) {
        const others = rows.filter((r) => r.id !== id && r[cfg.exclusive!] === true);
        if (others.length) await data.commit(others.map((o) => ({ type: "set" as const, path: `${cfg.key}/${o.id}`, data: { [cfg.exclusive!]: false, updatedAt: now }, merge: true })));
      }
      onSaved({ ...(row ?? {}), ...payload, id });
      await syncSite(data);
      onClose();
    } catch (e) {
      const code = (e as { code?: string })?.code;
      toast.error(code === "permission-denied" ? "Ditolak: akun ini tidak punya izin menulis (cek aturan Firestore & ADMIN_EMAILS)." : "Gagal menyimpan. Periksa koneksi lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  const suggestions = (f: Field) => [...new Set([...(f.suggestions ?? []), ...rows.map((r) => str(r[f.key])).filter(Boolean)])];

  const control = (f: Field, a: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => {
    const v = values[f.key];
    switch (f.type) {
      case "text": {
        const list = suggestions(f);
        const isTitle = f.key === cfg.titleKey;
        return (
          <>
            <Input {...a} value={str(v)} maxLength={f.max} placeholder={f.placeholder} list={list.length ? `${a.id}-dl` : undefined}
              onChange={(e) => (isTitle ? setTitle(f.key, e.target.value) : set(f.key, e.target.value))} />
            {list.length > 0 && <datalist id={`${a.id}-dl`}>{list.map((s) => <option key={s} value={s} />)}</datalist>}
          </>
        );
      }
      case "url":
        return <Input {...a} type="url" inputMode="url" value={str(v)} placeholder="https://…" onChange={(e) => set(f.key, e.target.value)} />;
      case "number":
        return <Input {...a} type="number" min={0} max={9999} value={v === null || v === undefined ? "" : String(v)} onChange={(e) => set(f.key, e.target.value)} />;
      case "select":
        return (
          <Select {...a} value={str(v)} onChange={(e) => set(f.key, e.target.value)}>
            {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        );
      case "textarea":
        return <Textarea {...a} rows={f.rows ?? 3} maxLength={f.max} value={str(v)} onChange={(e) => (f.key === cfg.titleKey ? setTitle(f.key, e.target.value) : set(f.key, e.target.value))} />;
      case "slug":
        return (
          <div className="flex gap-2">
            <Input {...a} value={str(v)} maxLength={f.max} spellCheck={false} onChange={(e) => { slugTouched.current = true; set(f.key, e.target.value.toLowerCase().replace(/\s+/g, "-")); }} className="font-mono" />
            <Button size="md" title="Buat ulang dari judul" aria-label="Buat slug dari judul" icon={<Wand2 className="size-4" />}
              onClick={() => { slugTouched.current = false; set(f.key, uniqueSlug(str(values[cfg.titleKey]), takenSlugs)); }} />
          </div>
        );
      case "date": {
        const iso = fromIdDate(str(v));
        return (
          <div>
            <Input {...a} type="date" value={iso} onChange={(e) => set(f.key, toIdDate(e.target.value))} />
            {str(v) && <p className="mt-1 text-xs text-mute">Tampil di situs: {str(v)}</p>}
          </div>
        );
      }
      case "palette": {
        const sw = paletteSwatches(str(v));
        return (
          <div className="space-y-2">
            <Textarea {...a} rows={2} maxLength={f.max} value={str(v)} onChange={(e) => set(f.key, e.target.value)} />
            {sw.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label="Pratinjau warna">
                {sw.map((c) => (
                  <li key={c} className="flex items-center gap-2 rounded-md border border-line px-2 py-1 font-mono text-xs">
                    <span className="size-4 rounded-sm border border-white/20" style={{ background: c }} aria-hidden /> {c}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      }
      case "content":
        return <ContentEditor value={str(v)} onChange={(x) => set(f.key, x)} rows={f.rows ?? 12} aria={a} />;
      case "tags":
        return <TagInput {...a} value={arr<string>(v)} onChange={(x) => set(f.key, x)} />;
      case "lines":
      case "paragraphs":
        return <ListArea {...a} key={row?.id ?? "new"} mode={f.type} rows={f.rows} value={arr<string>(v)} onChange={(x) => set(f.key, x)} />;
      case "image":
        return <ImageField id={a.id} value={str(v)} folder={f.folder ?? cfg.key} onChange={(x) => set(f.key, x)} />;
      case "images":
        return <ImagesField value={arr<string>(v)} folder={f.folder ?? cfg.key} onChange={(x) => set(f.key, x)} />;
      case "results": {
        const list = arr<{ n?: string; l?: string }>(v);
        const slots = Array.from({ length: MAX_RESULTS }, (_, i) => list[i] ?? { n: "", l: "" });
        return (
          <div className="space-y-2">
            {slots.map((r, i) => (
              <div key={i} className="grid grid-cols-[110px_1fr] gap-2">
                <Input aria-label={`Hasil ${i + 1}: angka`} placeholder="40%" maxLength={20} value={str(r.n)} onChange={(e) => set(f.key, slots.map((s, k) => (k === i ? { ...s, n: e.target.value } : s)))} />
                <Input aria-label={`Hasil ${i + 1}: keterangan`} placeholder="lebih cepat" maxLength={60} value={str(r.l)} onChange={(e) => set(f.key, slots.map((s, k) => (k === i ? { ...s, l: e.target.value } : s)))} />
              </div>
            ))}
          </div>
        );
      }
      default:
        return null;
    }
  };

  let lastGroup = "";
  const fields = cfg.fields.map((f) => {
    const heading = f.group && f.group !== lastGroup ? f.group : null;
    lastGroup = f.group ?? lastGroup;
    if (f.type === "switch") {
      return (
        <Fragment key={f.key}>
          {heading && <h3 className="col-span-2 mt-3 border-t border-line pt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-mute first:mt-0 first:border-0 first:pt-0">{heading}</h3>}
          <div className="col-span-2 flex items-center justify-between gap-4 rounded-lg border border-line px-4 py-3">
            <div className="min-w-0">
              <label htmlFor={`${uid}-${f.key}`} className="text-sm font-semibold">{f.label}</label>
              {f.help && <p className="mt-0.5 text-xs text-mute">{f.help}</p>}
            </div>
            <Switch id={`${uid}-${f.key}`} label={f.label} checked={values[f.key] === true} onChange={(x) => set(f.key, x)} />
          </div>
        </Fragment>
      );
    }
    const len = typeof values[f.key] === "string" ? (values[f.key] as string).length : undefined;
    return (
      <Fragment key={f.key}>
        {heading && <h3 className="col-span-2 mt-3 border-t border-line pt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-mute first:mt-0 first:border-0 first:pt-0">{heading}</h3>}
        <FormField label={f.label} required={f.required} half={f.half} help={f.help} error={errors[f.key]} max={f.max} count={len}>
          {(a) => control(f, a)}
        </FormField>
      </Fragment>
    );
  });

  const published = values.published !== false;
  const path = row ? cfg.publicPath?.(row) : null;

  return (
    <>
      <Drawer
        open={open}
        onClose={requestClose}
        title={isNew ? `Tambah ${cfg.singular}` : `Edit ${cfg.singular}`}
        subtitle={isNew ? undefined : str(row?.[cfg.titleKey])}
        footer={
          <>
            {!isNew && path && published && (
              <Link href={path} target="_blank" rel="noopener noreferrer" className="mr-auto inline-flex h-10 items-center gap-2 text-sm text-mute hover:text-paper">
                <ExternalLink className="size-4" aria-hidden /> Lihat di situs
              </Link>
            )}
            {dirty && <span className="mr-1 text-xs text-amber-300">Belum disimpan</span>}
            <Button onClick={requestClose} disabled={busy}>Batal</Button>
            <Button variant="primary" onClick={save} loading={busy}>{isNew ? "Tambah" : "Simpan"}</Button>
          </>
        }
      >
        <div ref={body}>
          <form onSubmit={(e) => { e.preventDefault(); void save(); }} noValidate className="grid grid-cols-2 gap-x-4 gap-y-5">
            {fields}
          </form>
        </div>
      </Drawer>
      <ConfirmDialog open={askDiscard} onClose={() => setAskDiscard(false)} danger title="Buang perubahan?" confirmLabel="Buang" onConfirm={() => { setAskDiscard(false); onClose(); }}>
        <p>Ada perubahan yang belum disimpan. Jika ditutup sekarang, perubahan itu hilang.</p>
      </ConfirmDialog>
    </>
  );
}
