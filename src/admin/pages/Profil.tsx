"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useAdminData, type Doc } from "../lib/adapter";
import { cleanUrl, isHttpUrl } from "../lib/form";
import { cvToInput, normalizeWhatsapp, parseCv, splitHeadline, whatsappToInput } from "../lib/profile";
import { syncSite } from "../lib/sync";
import { Button, Card, Notice, PageHeader, Skeleton, Switch } from "../ui/base";
import { FormField, ImageField, Input, Textarea } from "../ui/fields";

type F = {
  name: string; title: string; headline: string; status: string; avatarUrl: string;
  p1: string; p2: string; stats: { n: string; l: string }[];
  email: string; whatsapp: string; linkedin: string; github: string; instagram: string; formspreeId: string;
  cv: string; seoTitle: string; seoDescription: string; seoImage: string; analytics: boolean;
};

const s = (v: unknown) => (typeof v === "string" ? v : "");
function fromDocs(landing: Doc | null, about: Doc | null): F {
  const stats = Array.isArray(about?.stats) ? (about!.stats as Doc[]) : [];
  return {
    name: s(landing?.hero?.name), title: s(landing?.hero?.title), headline: s(landing?.hero?.headline), status: s(landing?.hero?.status), avatarUrl: s(landing?.hero?.avatarUrl),
    p1: s(about?.profile?.p1), p2: s(about?.profile?.p2),
    stats: [0, 1, 2].map((i) => ({ n: stats[i]?.n === undefined ? "" : String(stats[i].n), l: s(stats[i]?.l) })),
    email: s(landing?.contact?.email) || s(landing?.hero?.email), whatsapp: whatsappToInput(landing?.cta?.whatsappUrl),
    linkedin: s(landing?.social?.linkedin), github: s(landing?.social?.github), instagram: s(landing?.social?.instagram), formspreeId: s(landing?.contact?.formspreeId),
    cv: cvToInput(landing?.resume), seoTitle: s(landing?.seo?.title), seoDescription: s(landing?.seo?.description), seoImage: s(landing?.seo?.ogImage),
    analytics: landing?.analytics?.enabled !== false,
  };
}

function validate(f: F): Record<string, string> {
  const e: Record<string, string> = {};
  if (!f.name.trim()) e.name = "Nama wajib diisi.";
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Format email tidak valid.";
  for (const k of ["linkedin", "github", "instagram", "seoImage"] as const) {
    const v = cleanUrl(f[k]);
    if (v && !isHttpUrl(v)) e[k] = "Harus berupa tautan http(s).";
  }
  if (f.whatsapp.trim() && !normalizeWhatsapp(f.whatsapp)) e.whatsapp = "Isi nomor WhatsApp (mis. 0822…) atau tautan wa.me.";
  if (f.cv.trim() && !parseCv(f.cv).googleDriveId && !parseCv(f.cv).cvUrl) e.cv = "Isi ID/URL Google Drive atau tautan http(s).";
  f.stats.forEach((st, i) => {
    if (st.n.trim() && !/^\d{1,6}$/.test(st.n.trim())) e[`stat${i}`] = "Angka saja.";
    else if (!!st.n.trim() !== !!st.l.trim()) e[`stat${i}`] = "Isi angka dan keterangan.";
  });
  return e;
}

export default function ProfilPage() {
  const data = useAdminData();
  const [f, setF] = useState<F | null>(null);
  const base = useRef("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [landing, about] = await Promise.all([data.get("settings/landing"), data.get("about/data")]);
        if (!alive) return;
        const v = fromDocs(landing, about);
        base.current = JSON.stringify(v);
        setF(v);
      } catch {
        if (alive) { setError("Tidak bisa memuat profil. Periksa koneksi dan izin akun."); const v = fromDocs(null, null); base.current = JSON.stringify(v); setF(v); }
      }
    })();
    return () => { alive = false; };
  }, [data]);

  const dirty = f !== null && JSON.stringify(f) !== base.current;
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const headline = useMemo(() => (f ? splitHeadline(f.headline) : null), [f]);
  if (!f) return <div className="space-y-3" aria-busy="true"><Skeleton className="h-10 w-64" />{[0, 1, 2].map((i) => <Skeleton key={i} className="h-48" />)}</div>;

  const set = <K extends keyof F>(k: K, v: F[K]) => { setF((p) => p && { ...p, [k]: v }); setErrors((e) => { if (!e[k as string]) return e; const n = { ...e }; delete n[k as string]; return n; }); };

  const save = async () => {
    const errs = validate(f);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error("Periksa kembali isian yang ditandai.");
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[data-field-error]")?.scrollIntoView({ block: "center", behavior: "smooth" }));
      return;
    }
    setBusy(true);
    try {
      const cv = parseCv(f.cv);
      const t = (v: string, n = 300) => v.trim().slice(0, n);
      await data.set("settings/landing", {
        hero: { name: t(f.name, 80), title: t(f.title, 80), headline: t(f.headline, 400), status: t(f.status, 160), avatarUrl: cleanUrl(f.avatarUrl), email: t(f.email, 120) },
        contact: { email: t(f.email, 120), formspreeId: t(f.formspreeId, 40) },
        cta: { whatsappUrl: normalizeWhatsapp(f.whatsapp), ...(f.email.trim() ? { emailUrl: `mailto:${f.email.trim()}?subject=Kolaborasi%20Proyek` } : {}) },
        resume: cv,
        social: { linkedin: cleanUrl(f.linkedin), github: cleanUrl(f.github), instagram: cleanUrl(f.instagram) },
        seo: { title: t(f.seoTitle, 100), description: t(f.seoDescription, 170), ogImage: cleanUrl(f.seoImage) },
        analytics: { enabled: f.analytics },
        updatedAt: Date.now(),
      }, true);
      await data.set("about/data", {
        profile: { p1: t(f.p1, 800), p2: t(f.p2, 800) },
        stats: f.stats.filter((x) => x.n.trim() && x.l.trim()).map((x) => ({ n: Number(x.n), l: t(x.l, 40) })),
        updatedAt: Date.now(),
      }, true);
      base.current = JSON.stringify(f);
      setF({ ...f });
      await syncSite(data);
    } catch (e) {
      toast.error((e as { code?: string })?.code === "permission-denied" ? "Ditolak: akun ini tidak punya izin menulis." : "Gagal menyimpan. Coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  const text = (k: keyof F, label: string, o: { help?: string; half?: boolean; max?: number; type?: string; ph?: string } = {}) => (
    <FormField label={label} help={o.help} half={o.half} error={errors[k as string]} max={o.max} count={typeof f[k] === "string" ? (f[k] as string).length : undefined}>
      {(a) => <Input {...a} type={o.type ?? "text"} maxLength={o.max} placeholder={o.ph} value={f[k] as string} onChange={(e) => set(k, e.target.value as never)} />}
    </FormField>
  );

  return (
    <>
      <PageHeader
        title="Profil & Situs"
        desc="Teks hero, tentang saya, kontak, CV, dan SEO bawaan. Kosongkan kolom yang tidak dipakai; situs memakai teks standar."
        actions={<>{dirty && <span className="text-xs text-amber-300">Belum disimpan</span>}<Button variant="primary" onClick={save} loading={busy} disabled={!dirty}>Simpan</Button></>}
      />
      {error && <div className="mb-4"><Notice tone="danger">{error}</Notice></div>}
      <form ref={form} onSubmit={(e) => { e.preventDefault(); void save(); }} noValidate className="space-y-6">
        <Card className="p-5">
          <h2 className="mb-4 text-lg font-bold">Hero</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-5">
            {text("name", "Nama", { half: true, max: 80 })}
            {text("title", "Peran", { half: true, max: 80, ph: "Software Engineer" })}
            <FormField label="Headline" max={400} count={f.headline.length} error={errors.headline} help="Bungkus satu kata/frasa dengan *tanda bintang* agar tampil miring, mis. “Saya *Software Engineer* yang…”.">
              {(a) => <Textarea {...a} rows={3} maxLength={400} value={f.headline} onChange={(e) => set("headline", e.target.value)} />}
            </FormField>
            {headline && (
              <p className="col-span-2 -mt-2 rounded-lg border border-line bg-ink px-3 py-2 text-sm" aria-label="Pratinjau headline">
                {headline.before}<em className="font-serif-i not-italic text-signal underline decoration-signal/40 underline-offset-4" style={{ fontStyle: "italic" }}>{headline.em}</em>{headline.after}
              </p>
            )}
            {text("status", "Status “terbuka untuk proyek”", { max: 160, help: "Teks kecil di hero, mis. “Terbuka untuk proyek baru · Bogor”." })}
            <FormField label="Foto hero" help="Kosong = memakai foto bawaan situs.">{(a) => <ImageField id={a.id} value={f.avatarUrl} folder="profil" onChange={(v) => set("avatarUrl", v)} />}</FormField>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 text-lg font-bold">Tentang</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-5">
            <FormField label="Cerita (paragraf 1)" max={800} count={f.p1.length}>{(a) => <Textarea {...a} rows={3} maxLength={800} value={f.p1} onChange={(e) => set("p1", e.target.value)} />}</FormField>
            <FormField label="Cerita (paragraf 2)" max={800} count={f.p2.length}>{(a) => <Textarea {...a} rows={3} maxLength={800} value={f.p2} onChange={(e) => set("p2", e.target.value)} />}</FormField>
            <div className="col-span-2">
              <p className="mb-1.5 text-sm font-semibold">Tiga angka statistik</p>
              <div className="space-y-2">
                {f.stats.map((st, i) => (
                  <div key={i}>
                    <div className="grid grid-cols-[96px_1fr] gap-2">
                      <Input aria-label={`Statistik ${i + 1}: angka`} inputMode="numeric" placeholder="8" maxLength={6} value={st.n} aria-invalid={errors[`stat${i}`] ? true : undefined}
                        onChange={(e) => set("stats", f.stats.map((x, k) => (k === i ? { ...x, n: e.target.value } : x)))} />
                      <Input aria-label={`Statistik ${i + 1}: keterangan`} placeholder="Proyek dikerjakan" maxLength={40} value={st.l} aria-invalid={errors[`stat${i}`] ? true : undefined}
                        onChange={(e) => set("stats", f.stats.map((x, k) => (k === i ? { ...x, l: e.target.value } : x)))} />
                    </div>
                    {errors[`stat${i}`] && <p role="alert" data-field-error="1" className="mt-1 text-xs font-semibold text-red-400">{errors[`stat${i}`]}</p>}
                  </div>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-mute">Kosongkan semua untuk memakai statistik standar.</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 text-lg font-bold">Kontak & CV</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-5">
            {text("email", "Email", { half: true, type: "email", max: 120 })}
            {text("whatsapp", "WhatsApp", { half: true, max: 120, help: "Nomor (0822… atau +62…) atau tautan wa.me." })}
            {text("linkedin", "LinkedIn", { half: true, max: 300, ph: "https://www.linkedin.com/in/…" })}
            {text("github", "GitHub", { half: true, max: 300, ph: "https://github.com/…" })}
            {text("instagram", "Instagram", { half: true, max: 300, ph: "https://www.instagram.com/…" })}
            {text("formspreeId", "ID Formspree (formulir kontak)", { half: true, max: 40 })}
            {text("cv", "CV (ID atau URL Google Drive)", { max: 400, help: "Tempel tautan berbagi Google Drive atau ID file. Kosong = tombol CV disembunyikan." })}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 text-lg font-bold">SEO bawaan & analitik</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-5">
            {text("seoTitle", "Judul situs", { max: 100, help: "Tampil di tab browser dan hasil pencarian. Judul bawaan ±90 karakter; Google memotong tampilan di ±60, jadi bagian terpenting ada di depan." })}
            <FormField label="Deskripsi situs" max={170} count={f.seoDescription.length} help="Maksimal sekitar 160 karakter.">{(a) => <Textarea {...a} rows={2} maxLength={170} value={f.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} />}</FormField>
            <FormField label="Gambar OG (pratinjau tautan)" error={errors.seoImage} help="Rasio 1200×630 disarankan. Kosong = gambar bawaan.">{(a) => <ImageField id={a.id} value={f.seoImage} folder="seo" onChange={(v) => set("seoImage", v)} />}</FormField>
            <div className="col-span-2 flex items-center justify-between gap-4 rounded-lg border border-line px-4 py-3">
              <div><p className="text-sm font-semibold">Analytics pengunjung</p><p className="mt-0.5 text-xs text-mute">Firebase Analytics di situs publik (tidak aktif di admin).</p></div>
              <Switch checked={f.analytics} onChange={(v) => set("analytics", v)} label="Analytics pengunjung" />
            </div>
          </div>
        </Card>
      </form>
    </>
  );
}
