"use client";
import { AlertTriangle, CheckCircle2, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { COLLECTION_LIST, readKey, type CollectionConfig } from "../lib/schema";
import { useAdminData, type Doc, type Row } from "../lib/adapter";
import { cloudinaryReady } from "../lib/upload";
import { Badge, Card, Notice, PageHeader, Skeleton } from "../ui/base";

type Stat = { cfg: CollectionConfig; total: number; drafts: number };
type Check = { ok: boolean; text: string; href?: string; hint?: string };

const ago = (t: number) => {
  const s = Math.max(1, Math.round((Date.now() - t) / 1000));
  if (s < 60) return "baru saja";
  if (s < 3600) return `${Math.round(s / 60)} menit lalu`;
  if (s < 86400) return `${Math.round(s / 3600)} jam lalu`;
  return `${Math.round(s / 86400)} hari lalu`;
};

export default function Dashboard() {
  const data = useAdminData();
  const [stats, setStats] = useState<Stat[] | null>(null);
  const [checks, setChecks] = useState<Check[]>([]);
  const [recent, setRecent] = useState<{ id: string; title: string; label: string; at: number; href: string }[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [lists, landing, sections, status] = await Promise.all([
          Promise.all(COLLECTION_LIST.map((c) => data.list(c.key))),
          data.get("settings/landing") as Promise<Doc | null>,
          data.get("settings/sections"),
          data.status(),
        ]);
        if (!alive) return;
        const st = COLLECTION_LIST.map((cfg, i) => ({ cfg, total: lists[i].length, drafts: lists[i].filter((r: Row) => r.published === false).length }));
        setStats(st);

        const drafts = st.reduce((a, s) => a + s.drafts, 0);
        const list: Check[] = [];
        if (status && !status.adminEmailsConfigured)
          list.push({ ok: false, text: "ADMIN_EMAILS belum diatur di server", hint: "Tanpa ini, situs tidak otomatis diperbarui setelah menyimpan (permintaan segarkan ditolak). Isi variabel lingkungan ADMIN_EMAILS dengan email admin, lalu deploy ulang." });
        else if (status && !status.isAdmin)
          list.push({ ok: false, text: "Akun ini tidak ada di ADMIN_EMAILS", hint: "Perubahan tersimpan, tetapi situs baru ikut diperbarui sekitar 5 menit kemudian." });
        else if (status) list.push({ ok: true, text: "Penyegaran otomatis situs aktif" });
        list.push(landing?.hero?.avatarUrl ? { ok: true, text: "Foto hero sudah diisi" } : { ok: false, text: "Foto hero belum diisi", href: "/admin/profil" });
        list.push(landing?.resume?.googleDriveId || landing?.resume?.cvUrl ? { ok: true, text: "CV sudah diisi" } : { ok: false, text: "CV belum diisi", href: "/admin/profil" });
        // Kosong itu valid: judul dan deskripsi SEO diambil dari kode (sudah memuat nama lengkap dan peran). Admin hanya perlu mengisi bila ingin menimpanya.
        list.push({ ok: true, text: landing?.seo?.description ? "SEO bawaan dari admin dipakai" : "SEO memakai teks standar dari kode (sudah lengkap)" });
        list.push(sections ? { ok: true, text: "Pengaturan section tersimpan" } : { ok: false, text: "Pengaturan section belum disimpan (memakai bawaan)", href: "/admin/sections" });
        list.push(cloudinaryReady() ? { ok: true, text: "Unggah gambar (Cloudinary) siap" } : { ok: false, text: "Cloudinary belum diatur: unggah gambar tidak aktif", hint: "Isi NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME dan NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET, atau tempel URL gambar manual." });
        list.push(drafts ? { ok: false, text: `Ada ${drafts} entri berstatus draf`, hint: "Draf tidak tampil di situs." } : { ok: true, text: "Tidak ada entri draf" });
        setChecks(list);

        setRecent(
          COLLECTION_LIST.flatMap((cfg, i) =>
            lists[i].filter((r: Row) => typeof r.updatedAt === "number").map((r: Row) => ({ id: `${cfg.key}/${r.id}`, title: readKey(r, cfg.titleKey) || "(tanpa judul)", label: cfg.label, at: r.updatedAt as number, href: `/admin/${cfg.key}` })),
          ).sort((a, b) => b.at - a.at).slice(0, 6),
        );
      } catch {
        if (alive) { setError("Tidak bisa memuat data. Periksa koneksi dan izin akun (aturan Firestore)."); setStats([]); }
      }
    })();
    return () => { alive = false; };
  }, [data]);

  return (
    <>
      <PageHeader title="Dashboard" desc="Ringkasan konten dan hal yang perlu dilengkapi." />
      {error && <div className="mb-4"><Notice tone="danger">{error}</Notice></div>}

      <section aria-label="Jumlah konten" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats === null
          ? Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-24" />)
          : stats.map((s) => (
              <Link key={s.cfg.key} href={`/admin/${s.cfg.key}`} className="group rounded-xl border border-line bg-ink-2 p-4 transition hover:border-mute/50">
                <p className="text-xs text-mute">{s.cfg.label}</p>
                <p className="mt-1 text-3xl font-extrabold tabular-nums">{s.total}</p>
                <p className="mt-1 text-xs text-mute">{s.drafts ? `${s.drafts} draf` : "semua aktif"}</p>
              </Link>
            ))}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="cl" className="min-w-0">
          <h2 id="cl" className="mb-3 text-lg font-bold">Kelengkapan</h2>
          <Card className="divide-y divide-line">
            {checks.length === 0 && !error ? <Skeleton className="m-4 h-32" /> : null}
            {checks.map((c) => (
              <div key={c.text} className="flex items-start gap-3 px-4 py-3">
                {c.ok ? <CheckCircle2 className="mt-0.5 size-[18px] shrink-0 text-signal" aria-label="Beres" /> : <AlertTriangle className="mt-0.5 size-[18px] shrink-0 text-amber-300" aria-label="Perlu perhatian" />}
                <div className="min-w-0 flex-1 text-sm">
                  <p className={c.ok ? "text-paper/80" : "font-semibold"}>{c.text}</p>
                  {c.hint && <p className="mt-0.5 text-xs text-mute">{c.hint}</p>}
                </div>
                {!c.ok && c.href && <Link href={c.href} className="shrink-0 text-sm font-semibold text-signal hover:underline">Lengkapi</Link>}
              </div>
            ))}
          </Card>
        </section>

        <div className="min-w-0 space-y-6">
          <section aria-labelledby="sc">
            <h2 id="sc" className="mb-3 text-lg font-bold">Pintasan</h2>
            <div className="grid grid-cols-2 gap-2">
              {COLLECTION_LIST.filter((c) => ["projects", "blog", "gallery", "testimonials", "services", "certificates"].includes(c.key)).map((c) => (
                <Link key={c.key} href={`/admin/${c.key}?new=1`} className="flex h-11 items-center gap-2 rounded-lg border border-line bg-ink-2 px-3 text-sm font-semibold transition hover:border-signal/60 hover:text-signal">
                  <Plus className="size-4" aria-hidden /> Tambah {c.singular}
                </Link>
              ))}
            </div>
          </section>
          <section aria-labelledby="rc">
            <h2 id="rc" className="mb-3 text-lg font-bold">Perubahan terbaru</h2>
            <Card>
              {recent.length === 0 ? (
                <p className="p-4 text-sm text-mute">Belum ada catatan perubahan. Muncul setelah Anda menyimpan entri.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {recent.map((r) => (
                    <li key={r.id}>
                      <Link href={r.href} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm hover:bg-white/4">
                        <span className="min-w-0 truncate">{r.title}</span>
                        <span className="flex shrink-0 items-center gap-2 text-xs text-mute"><Badge>{r.label}</Badge>{ago(r.at)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </section>
        </div>
      </div>
    </>
  );
}
