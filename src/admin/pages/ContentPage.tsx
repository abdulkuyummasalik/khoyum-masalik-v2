"use client";
import { ArrowDown, ArrowUp, ExternalLink, ImageIcon, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { sortByOrder } from "@/lib/collections";
import { resolveSections, SECTION_DEFS, type SectionsDoc } from "@/lib/sections";
import { useAdminData, type Row } from "../lib/adapter";
import { move, renumber } from "../lib/form";
import { dateOf, readKey, type CollectionConfig } from "../lib/schema";
import { syncSite } from "../lib/sync";
import { Badge, Button, EmptyState, IconButton, Notice, PageHeader, Skeleton, StatusBadge, Switch } from "../ui/base";
import { ConfirmDialog } from "../ui/dialogs";
import { Input, Select } from "../ui/fields";
import { ContentForm } from "./ContentForm";

const errText = (e: unknown) =>
  (e as { code?: string })?.code === "permission-denied"
    ? "Ditolak oleh aturan Firestore: akun ini tidak punya izin."
    : "Gagal memuat/menyimpan data. Periksa koneksi lalu coba lagi.";

function Thumb({ src }: { src: string }) {
  const [bad, setBad] = useState(false);
  return src && !bad ? <img src={src} alt="" loading="lazy" onError={() => setBad(true)} className="size-full object-cover" /> : <ImageIcon className="size-5 text-mute" aria-hidden />;
}

export default function ContentPage({ cfg }: { cfg: CollectionConfig }) {
  const data = useAdminData();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [sectionOff, setSectionOff] = useState(false);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | "on" | "off">("all");
  const [cat, setCat] = useState("");
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const [list, sec] = await Promise.all([data.list(cfg.key), data.get("settings/sections")]);
      setRows(list);
      // Pintasan dashboard: /admin/<koleksi>?new=1 langsung membuka form tambah.
      if (new URLSearchParams(window.location.search).get("new") === "1") {
        setEditing("new");
        window.history.replaceState(null, "", window.location.pathname);
      }
      setSectionOff(!resolveSections(sec as SectionsDoc | null).find((s) => s.id === cfg.section)?.enabled);
    } catch (e) {
      setError(errText(e));
      setRows([]);
    }
  }, [data, cfg.key, cfg.section]);
  useEffect(() => {
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, [load]);

  const sorted = useMemo(() => {
    if (!rows) return [];
    return cfg.dateSortKey ? [...rows].sort((a, b) => dateOf(b, cfg.dateSortKey!) - dateOf(a, cfg.dateSortKey!)) : sortByOrder(rows);
  }, [rows, cfg.dateSortKey]);

  const categories = useMemo(
    () => (cfg.categoryKey ? [...new Set(sorted.map((r) => readKey(r, cfg.categoryKey!)).filter(Boolean))].sort() : []),
    [sorted, cfg.categoryKey],
  );
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return sorted.filter((r) => {
      if (status === "on" && r.published === false) return false;
      if (status === "off" && r.published !== false) return false;
      if (cat && readKey(r, cfg.categoryKey ?? "") !== cat) return false;
      return !s || [readKey(r, cfg.titleKey), readKey(r, cfg.subtitleKey ?? ""), readKey(r, "slug")].join(" ").toLowerCase().includes(s);
    });
  }, [sorted, q, status, cat, cfg]);
  const filtering = !!(q.trim() || status !== "all" || cat);
  const canMove = cfg.hasOrder && !filtering;

  const section = SECTION_DEFS.find((s) => s.id === cfg.section);

  const toggle = async (r: Row, on: boolean) => {
    const before = rows;
    setRows((p) => p && p.map((x) => (x.id === r.id ? { ...x, published: on } : x)));
    try {
      await data.set(`${cfg.key}/${r.id}`, { published: on, updatedAt: Date.now() }, true);
      await syncSite(data);
    } catch (e) {
      setRows(before);
      toast.error(errText(e));
    }
  };

  const shift = async (r: Row, dir: -1 | 1) => {
    const i = sorted.findIndex((x) => x.id === r.id);
    const next = move(sorted, i, dir);
    const changes = renumber(next.map((x) => x.id), Object.fromEntries(sorted.map((x) => [x.id, typeof x.order === "number" ? x.order : undefined])));
    if (!changes.length) return;
    const before = rows;
    const map = new Map(changes.map((c) => [c.id, c.order]));
    setRows((p) => p && p.map((x) => (map.has(x.id) ? { ...x, order: map.get(x.id) } : x)));
    try {
      await data.commit(changes.map((c) => ({ type: "set" as const, path: `${cfg.key}/${c.id}`, data: { order: c.order, updatedAt: Date.now() }, merge: true })));
      await syncSite(data);
    } catch (e) {
      setRows(before);
      toast.error(errText(e));
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await data.remove(`${cfg.key}/${deleting.id}`);
      setRows((p) => p && p.filter((x) => x.id !== deleting.id));
      setDeleting(null);
      await syncSite(data, { ok: "Terhapus, situs diperbarui", late: "Terhapus, situs diperbarui dalam ±5 menit" });
    } catch (e) {
      toast.error(errText(e));
    } finally {
      setBusy(false);
    }
  };

  const onSaved = (r: Row) => setRows((p) => (p ? (p.some((x) => x.id === r.id) ? p.map((x) => (x.id === r.id ? r : x)) : [...p, r]) : [r]));

  return (
    <>
      <PageHeader
        title={cfg.label}
        desc={`Tampil di bagian “${section?.name}” pada beranda. ${cfg.dateSortKey ? "Diurutkan dari tanggal terbaru." : "Diurutkan menurut nomor urut."}`}
        actions={<Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setEditing("new")} disabled={rows === null}>Tambah {cfg.singular}</Button>}
      />

      {sectionOff && (
        <div className="mb-4">
          <Notice tone="warn" title={`Bagian “${section?.name}” sedang nonaktif`}>
            Entri di sini tetap tersimpan tetapi tidak tampil di beranda. Aktifkan di <Link href="/admin/sections" className="font-semibold underline">Section beranda</Link>.
          </Notice>
        </div>
      )}
      {error && <div className="mb-4"><Notice tone="danger" title="Tidak bisa memuat data">{error}</Notice></div>}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mute" aria-hidden />
          <Input aria-label={`Cari ${cfg.label.toLowerCase()}`} placeholder={`Cari ${cfg.label.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
        <Select aria-label="Filter status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="w-auto!">
          <option value="all">Semua status</option>
          <option value="on">Aktif</option>
          <option value="off">Draf</option>
        </Select>
        {categories.length > 1 && (
          <Select aria-label="Filter kategori" value={cat} onChange={(e) => setCat(e.target.value)} className="w-auto! max-w-48">
            <option value="">Semua kategori</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        )}
      </div>

      {rows === null ? (
        <div className="space-y-2" aria-busy="true" aria-label="Memuat">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[68px]" />)}</div>
      ) : !sorted.length ? (
        <EmptyState
          icon={<Plus className="size-5" />}
          title={`Belum ada ${cfg.singular}`}
          desc="Situs tetap tampil normal tanpa entri ini. Tambahkan yang pertama."
          action={<Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setEditing("new")}>Tambah {cfg.singular}</Button>}
        />
      ) : !filtered.length ? (
        <EmptyState icon={<Search className="size-5" />} title="Tidak ada yang cocok" desc="Ubah kata kunci atau filter." action={<Button onClick={() => { setQ(""); setStatus("all"); setCat(""); }}>Reset filter</Button>} />
      ) : (
        <>
          <p className="mb-2 text-xs text-mute" aria-live="polite">{filtering ? `${filtered.length} dari ${sorted.length}` : `${sorted.length}`} entri{cfg.hasOrder && filtering ? " · urutkan dimatikan saat filter aktif" : ""}</p>
          <ul className="overflow-hidden rounded-xl border border-line bg-ink-2">
            {filtered.map((r) => {
              const on = r.published !== false;
              const title = readKey(r, cfg.titleKey) || "(tanpa judul)";
              const sub = [readKey(r, cfg.subtitleKey ?? ""), cfg.meta?.(r)].filter(Boolean).join(" · ");
              const path = cfg.publicPath?.(r);
              const idx = sorted.findIndex((x) => x.id === r.id);
              const img = cfg.imageKey ? readKey(r, cfg.imageKey) : "";
              return (
                <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-3 py-3 last:border-0 sm:px-4">
                  {cfg.imageKey && (
                    <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-ink">
                      <Thumb src={img} />
                    </div>
                  )}
                  <div className="min-w-0 flex-1 basis-40">
                    <p className={`truncate font-semibold ${on ? "" : "text-paper/60"}`}>{title}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-mute">
                      {sub && <span className="truncate">{sub}</span>}
                      {r.featured === true && <Badge tone="active">Unggulan</Badge>}
                      {r.highlighted === true && <Badge tone="active">Disorot</Badge>}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {cfg.hasOrder && (
                      <>
                        <span className="w-7 text-right font-mono text-xs text-mute" title="Nomor urut">{typeof r.order === "number" ? r.order : "–"}</span>
                        <IconButton label={`Naikkan ${title}`} disabled={!canMove || idx === 0} onClick={() => shift(r, -1)}><ArrowUp className="size-4" /></IconButton>
                        <IconButton label={`Turunkan ${title}`} disabled={!canMove || idx === sorted.length - 1} onClick={() => shift(r, 1)}><ArrowDown className="size-4" /></IconButton>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch checked={on} onChange={(v) => toggle(r, v)} label={`${on ? "Jadikan draf" : "Aktifkan"}: ${title}`} />
                    <span className="hidden w-14 sm:inline-block"><StatusBadge published={on} /></span>
                  </div>
                  <div className="ml-auto flex items-center">
                    <IconButton label={`Edit ${title}`} onClick={() => setEditing(r)}><Pencil className="size-4" /></IconButton>
                    {path && on ? (
                      <Link href={path} target="_blank" rel="noopener noreferrer" aria-label={`Lihat di situs: ${title}`} title="Lihat di situs" className="inline-grid size-9 place-items-center rounded-lg text-paper/70 hover:bg-white/8 hover:text-paper"><ExternalLink className="size-4" /></Link>
                    ) : null}
                    <IconButton label={`Hapus ${title}`} className="hover:text-red-300" onClick={() => setDeleting(r)}><Trash2 className="size-4" /></IconButton>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {editing && rows && (
        <ContentForm key={editing === "new" ? "new" : editing.id} cfg={cfg} row={editing === "new" ? null : editing} rows={rows} open onClose={() => setEditing(null)} onSaved={onSaved} />
      )}
      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} onConfirm={remove} busy={busy} danger title={`Hapus ${cfg.singular}?`} confirmLabel="Hapus">
        <p><strong>{deleting ? readKey(deleting, cfg.titleKey) : ""}</strong> akan dihapus permanen dan hilang dari situs. Tindakan ini tidak bisa dibatalkan.</p>
        <p className="text-mute">Ragu? Jadikan draf saja lewat saklar di daftar.</p>
      </ConfirmDialog>
    </>
  );
}
