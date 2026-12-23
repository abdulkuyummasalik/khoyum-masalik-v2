"use client";
import { ArrowDown, ArrowUp, Lock } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { listPageEnabled, LIST_PAGES, resolveSections, toSectionsDoc, type ListPageKey, type SectionId, type SectionsDoc } from "@/lib/sections";
import { useAdminData } from "../lib/adapter";
import { move } from "../lib/form";
import { syncSite } from "../lib/sync";
import { Button, Card, IconButton, Notice, PageHeader, Skeleton, Switch } from "../ui/base";
import { Input } from "../ui/fields";

type Item = { id: SectionId; enabled: boolean; label: string };

const toItems = (doc: SectionsDoc | null): Item[] => resolveSections(doc).map((s) => ({ id: s.id, enabled: s.enabled, label: s.menuLabel }));
const toPages = (doc: SectionsDoc | null): Record<ListPageKey, boolean> => ({
  projects: listPageEnabled(doc, "projects"), blog: listPageEnabled(doc, "blog"), gallery: listPageEnabled(doc, "gallery"),
});

export default function SectionsPage() {
  const data = useAdminData();
  const [items, setItems] = useState<Item[] | null>(null);
  const [pages, setPages] = useState<Record<ListPageKey, boolean>>({ projects: true, blog: true, gallery: true });
  const [saved, setSaved] = useState("");
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [stored, setStored] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const doc = (await data.get("settings/sections")) as SectionsDoc | null;
        if (!alive) return;
        const it = toItems(doc);
        const pg = toPages(doc);
        setItems(it);
        setPages(pg);
        setStored(!!doc);
        setSaved(JSON.stringify({ it, pg }));
        // Jumlah entri terbit per koleksi (informasi saja; baca-saja).
        const defs = resolveSections(null).filter((s) => s.collection);
        const entries = await Promise.all(defs.map(async (s) => [s.id, (await data.list(s.collection!)).filter((r) => r.published !== false).length] as const));
        if (alive) setCounts(Object.fromEntries(entries));
      } catch {
        if (alive) { setError("Tidak bisa memuat pengaturan. Periksa koneksi dan izin akun."); setItems(toItems(null)); }
      }
    })();
    return () => { alive = false; };
  }, [data]);

  const dirty = useMemo(() => items !== null && saved !== "" && JSON.stringify({ it: items, pg: pages }) !== saved, [items, pages, saved]);
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const update = (id: SectionId, patch: Partial<Item>) => setItems((p) => p && p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const shift = (id: SectionId, dir: -1 | 1) =>
    setItems((p) => {
      if (!p) return p;
      const i = p.findIndex((x) => x.id === id);
      const j = i + dir;
      // Hero (pertama) dan Kontak (terakhir) tidak ikut berpindah.
      if (j < 1 || j > p.length - 2) return p;
      return move(p, i, dir);
    });

  const save = async () => {
    if (!items) return;
    setBusy(true);
    try {
      await data.set("settings/sections", { ...toSectionsDoc(items, pages), updatedAt: Date.now() }, false);
      setSaved(JSON.stringify({ it: items, pg: pages }));
      setStored(true);
      await syncSite(data);
    } catch (e) {
      toast.error((e as { code?: string })?.code === "permission-denied" ? "Ditolak: akun ini tidak punya izin menulis." : "Gagal menyimpan. Coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Section beranda"
        desc="Atur bagian mana yang tampil di beranda, urutannya, dan nama di menu. Perubahan langsung berlaku di beranda, navbar, menu layar penuh, dan palet perintah."
        actions={
          <>
            {dirty && <span className="text-xs text-amber-300">Belum disimpan</span>}
            <Button variant="primary" onClick={save} loading={busy} disabled={!dirty && stored}>Simpan</Button>
          </>
        }
      />
      {error && <div className="mb-4"><Notice tone="danger">{error}</Notice></div>}
      {items && !stored && !error && (
        <div className="mb-4"><Notice>Belum ada pengaturan tersimpan. Semua section tampil dengan urutan bawaan; klik Simpan untuk menyimpannya.</Notice></div>
      )}

      {items === null ? (
        <div className="space-y-2" aria-busy="true">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : (
        <ol className="overflow-hidden rounded-xl border border-line bg-ink-2">
          {items.map((it, i) => {
            const def = resolveSections(null).find((s) => s.id === it.id)!;
            const locked = !!def.locked;
            const n = counts[it.id];
            const empty = !locked && def.collection && n === 0;
            return (
              <li key={it.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-3 py-3 last:border-0 sm:px-4">
                <span className="w-6 font-mono text-xs text-mute">{String(i + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1 basis-40">
                  <p className={`flex items-center gap-2 font-semibold ${it.enabled ? "" : "text-paper/55"}`}>
                    {def.name}
                    {locked && <Lock className="size-3.5 text-mute" aria-label="Terkunci" />}
                  </p>
                  <p className="mt-0.5 text-xs text-mute">
                    {locked
                      ? it.id === "beranda"
                        ? "Terkunci: bagian pembuka selalu tampil dan selalu pertama."
                        : "Terkunci: berisi formulir kontak, selalu tampil dan selalu terakhir."
                      : empty
                        ? "Belum ada entri aktif: otomatis disembunyikan di situs."
                        : n !== undefined
                          ? `${n} entri aktif`
                          : "\u00a0"}
                  </p>
                </div>
                <div className="w-full sm:w-44">
                  <label className="sr-only" htmlFor={`lbl-${it.id}`}>Label menu {def.name}</label>
                  <Input id={`lbl-${it.id}`} value={it.label} maxLength={24} disabled={it.id === "beranda"} placeholder={def.label} onChange={(e) => update(it.id, { label: e.target.value })} />
                </div>
                <div className="flex items-center gap-1">
                  <IconButton label={`Naikkan ${def.name}`} disabled={locked || i <= 1} onClick={() => shift(it.id, -1)}><ArrowUp className="size-4" /></IconButton>
                  <IconButton label={`Turunkan ${def.name}`} disabled={locked || i >= items.length - 2} onClick={() => shift(it.id, 1)}><ArrowDown className="size-4" /></IconButton>
                </div>
                <div className="flex w-24 items-center justify-end gap-2">
                  <span className="text-xs text-mute">{it.enabled ? "Aktif" : "Mati"}</span>
                  <Switch checked={it.enabled} disabled={locked} label={`${it.enabled ? "Matikan" : "Aktifkan"} ${def.name}`} onChange={(v) => update(it.id, { enabled: v })} />
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <h2 className="mb-3 mt-10 text-lg font-bold">Halaman daftar</h2>
      <Card className="divide-y divide-line">
        {LIST_PAGES.map((p) => (
          <div key={p.key} className="flex items-center justify-between gap-4 px-4 py-3.5">
            <div className="min-w-0">
              <p className="font-semibold">Tampilkan halaman daftar {p.label.toLowerCase()} <code className="ml-1 font-mono text-xs text-mute">{p.path}</code></p>
              <p className="mt-0.5 text-xs text-mute">Bila mati: {p.path} menjadi 404, hilang dari sitemap, palet perintah, dan tombol “Lihat semua”. Halaman detail tetap bisa dibuka lewat tautan langsung.</p>
            </div>
            <Switch checked={pages[p.key]} label={`Halaman daftar ${p.label}`} onChange={(v) => setPages((x) => ({ ...x, [p.key]: v }))} />
          </div>
        ))}
      </Card>
    </>
  );
}
