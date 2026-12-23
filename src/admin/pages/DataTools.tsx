"use client";
import { AlertTriangle, CheckCircle2, CircleDashed, Loader2, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { buildFreshData, countFresh, DATA_COLLECTIONS, type DataCollection } from "@/lib/fresh-data";
import { useAdminData } from "../lib/adapter";
import { countExisting, runReset, type ResetProgress } from "../lib/reset";
import { syncSite } from "../lib/sync";
import { DATA_TOOLS_ENABLED } from "../nav";
import { Button, Card, EmptyState, Notice, PageHeader } from "../ui/base";
import { ConfirmDialog } from "../ui/dialogs";

const LABEL: Record<DataCollection, string> = {
  projects: "Proyek", gallery: "Galeri", blog: "Tulisan", testimonials: "Testimoni", services: "Layanan", certificates: "Sertifikat",
  experience: "Pengalaman", skills: "Keahlian", about: "Tentang (about)", settings: "Pengaturan (settings)",
};

type Plan = { cols: DataCollection[]; existing: Record<string, string[]>; typed: string };

export default function DataTools() {
  const data = useAdminData();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState<string>("");
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<Record<string, ResetProgress>>({});
  const [done, setDone] = useState<ResetProgress[] | null>(null);
  const fresh = countFresh(buildFreshData());

  if (!DATA_TOOLS_ENABLED) {
    return (
      <>
        <PageHeader title="Data" />
        <EmptyState icon={<AlertTriangle className="size-5" />} title="Alat data dinonaktifkan" desc="Halaman ini hanya aktif bila NEXT_PUBLIC_ENABLE_DATA_TOOLS=true (disarankan hanya di lingkungan lokal)." />
      </>
    );
  }

  const prepare = async (cols: DataCollection[], typed: string) => {
    setLoading(typed);
    try {
      setPlan({ cols, existing: await countExisting(data, cols), typed });
    } catch {
      toast.error("Gagal menghitung dokumen. Periksa koneksi/izin akun.");
    } finally {
      setLoading("");
    }
  };

  const execute = async () => {
    if (!plan) return;
    setRunning(true);
    setDone(null);
    setProgress(Object.fromEntries(plan.cols.map((c) => [c, { collection: c, status: "pending", toDelete: plan.existing[c]?.length ?? 0, deleted: 0, toWrite: fresh[c], written: 0 } as ResetProgress])));
    const res = await runReset(data, plan.cols, plan.existing, (p) => setProgress((s) => ({ ...s, [p.collection]: p })));
    setRunning(false);
    setDone(res);
    setPlan(null);
    const failed = res.filter((r) => r.status === "error");
    if (failed.length) toast.error(`${failed.length} koleksi gagal. Aman diulang (ID deterministik).`);
    await syncSite(data, { ok: failed.length ? "Sebagian selesai, situs diperbarui" : "Data selesai direset, situs diperbarui", late: "Data selesai direset, situs diperbarui dalam ±5 menit" });
  };

  const total = (n: Record<string, number>, cols: DataCollection[]) => cols.reduce((a, c) => a + (n[c] ?? 0), 0);
  const del = plan ? Object.fromEntries(plan.cols.map((c) => [c, plan.existing[c]?.length ?? 0])) : {};

  return (
    <>
      <PageHeader title="Data" desc="Mulai dari nol: hapus isi koleksi lalu isi ulang dari data bawaan proyek. Hanya untuk lingkungan lokal/pengembangan." />
      <div className="space-y-6">
        <Notice tone="danger" title="Tindakan ini menghapus data secara permanen">
          Dokumen di koleksi yang dipilih dihapus lebih dulu, lalu ditulis ulang dari data bawaan (ID deterministik, aman diulang; semua entri berstatus aktif). Tidak ada fitur ekspor/impor cadangan: pastikan Anda memang ingin mengganti isi saat ini.
        </Notice>

        <Card className="p-5">
          <h2 className="text-lg font-bold">Reset semua &amp; isi ulang</h2>
          <p className="mt-1 text-sm text-mute">Menghapus semua dokumen di 10 koleksi lalu menulis {total(fresh, [...DATA_COLLECTIONS])} dokumen bawaan, termasuk <code className="font-mono text-xs">settings/sections</code> dengan semua section aktif.</p>
          <div className="mt-4">
            <Button variant="danger-solid" loading={loading === "RESET SEMUA"} disabled={running} onClick={() => prepare([...DATA_COLLECTIONS], "RESET SEMUA")}>Reset semua &amp; isi ulang dari data proyek</Button>
          </div>
        </Card>

        <Card>
          <div className="border-b border-line px-5 py-4"><h2 className="text-lg font-bold">Per koleksi</h2><p className="mt-0.5 text-sm text-mute">Reset satu koleksi saja.</p></div>
          <ul className="divide-y divide-line">
            {DATA_COLLECTIONS.map((c) => (
              <li key={c} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="font-semibold">{LABEL[c]} <code className="ml-1 font-mono text-xs text-mute">{c}</code></p>
                  <p className="text-xs text-mute">{fresh[c]} dokumen bawaan</p>
                </div>
                <Button size="sm" variant="danger" loading={loading === c} disabled={running} onClick={() => prepare([c], c)}>Reset koleksi ini &amp; isi ulang</Button>
              </li>
            ))}
          </ul>
        </Card>

        {(running || done) && (
          <Card className="p-5" aria-live="polite">
            <h2 className="mb-3 text-lg font-bold">{running ? "Sedang berjalan…" : "Hasil"}</h2>
            <ul className="space-y-2">
              {Object.values(progress).map((p) => (
                <li key={p.collection} className="flex flex-wrap items-center gap-3 text-sm">
                  {p.status === "done" ? <CheckCircle2 className="size-[18px] text-signal" aria-label="Berhasil" />
                    : p.status === "error" ? <XCircle className="size-[18px] text-red-400" aria-label="Gagal" />
                    : p.status === "running" ? <Loader2 className="size-[18px] animate-spin text-mute" aria-label="Berjalan" />
                    : <CircleDashed className="size-[18px] text-mute" aria-label="Menunggu" />}
                  <span className="w-44 font-semibold">{LABEL[p.collection]}</span>
                  <span className="font-mono text-xs text-mute">hapus {p.deleted}/{p.toDelete} · tulis {p.written}/{p.toWrite}</span>
                  {p.error && <span className="text-xs font-semibold text-red-400">{p.error}</span>}
                </li>
              ))}
            </ul>
            {done && <p className="mt-4 text-sm text-paper/85">{done.every((r) => r.status === "done") ? "Selesai: semua koleksi berhasil." : "Selesai dengan kegagalan: jalankan lagi koleksi yang gagal."}</p>}
          </Card>
        )}
      </div>

      <ConfirmDialog
        open={!!plan}
        onClose={() => setPlan(null)}
        onConfirm={execute}
        busy={running}
        danger
        title={plan && plan.cols.length === 1 ? `Reset koleksi “${plan.cols[0]}”?` : "Reset semua data?"}
        confirmLabel="Hapus & isi ulang"
        typeToConfirm={plan?.typed}
      >
        {plan && (
          <>
            <p>Akan <strong>menghapus {total(del, plan.cols)} dokumen</strong> dan <strong>menulis {total(fresh, plan.cols)} dokumen</strong>.</p>
            <ul className="space-y-1 rounded-lg border border-line bg-ink p-3 font-mono text-xs">
              {plan.cols.map((c) => <li key={c} className="flex justify-between gap-4"><span>{c}</span><span className="text-mute">hapus {del[c] ?? 0} → tulis {fresh[c]}</span></li>)}
            </ul>
            <p className="text-mute">Penghapusan tidak bisa dibatalkan.</p>
          </>
        )}
      </ConfirmDialog>
    </>
  );
}
