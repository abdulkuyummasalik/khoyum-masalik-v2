"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { scrollTop } from "@/lib/scroll";

// reCAPTCHA (pihak ketiga, berat) baru dimuat saat drawer pertama kali dibuka.
const ReCAPTCHA = dynamic(() => import("react-google-recaptcha"), { ssr: false });
const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";

/** Email besar: klik = salin ke clipboard + toast. */
export function EmailCopy({ email }: { email: string }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      toast.success("Email disalin ke clipboard");
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Salin email ${email}`}
      data-cursor="SALIN"
      className="font-display inline-flex min-h-11 items-center break-all text-left text-[clamp(1.5rem,5.2vw,76px)] normal-case underline decoration-ink decoration-[3px] underline-offset-[0.12em] transition hover:opacity-70"
    >
      {email}
    </button>
  );
}

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={scrollTop}
      className="label-mono inline-flex h-11 items-center gap-2 rounded-full border border-ink/40 px-5 transition hover:bg-ink hover:text-signal"
    >
      Kembali ke atas <span aria-hidden>↑</span>
    </button>
  );
}

/** Tombol + drawer form kontak (Formspree + reCAPTCHA). Dialog native: Esc menutup, fokus terkunci. */
export function ContactDrawer({ formspreeId }: { formspreeId: string }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0); // naikkan untuk me-reset reCAPTCHA (token sekali pakai)

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    if (fd.get("_gotcha")) return; // honeypot terisi: bot, diam-diam abaikan
    if (SITE_KEY && !token) return setError("Centang reCAPTCHA terlebih dahulu.");
    setSending(true);
    try {
      if (token) fd.set("g-recaptcha-response", token);
      const res = await fetch(`https://formspree.io/f/${formspreeId}`, {
        method: "POST",
        body: fd,
        headers: { Accept: "application/json" },
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as { errors?: { message?: string }[] } | null;
        throw new Error(j?.errors?.[0]?.message || "server");
      }
      toast.success("Pesan terkirim! Saya akan membalas secepatnya.");
      (e.target as HTMLFormElement).reset();
      setToken(null);
      setOpen(false);
    } catch (err) {
      // Pesan ditampilkan di dalam dialog (toast tertutup dialog modal) dan reCAPTCHA di-reset (token sekali pakai).
      const m = (err as Error).message;
      setError(
        m && m !== "server" && !/failed to fetch|networkerror|load failed/i.test(m)
          ? `Pesan belum terkirim: ${m}`
          : "Pesan belum terkirim. Periksa koneksi internet Anda lalu coba lagi, atau kirim langsung lewat email.",
      );
      setCaptchaKey((k) => k + 1);
      setToken(null);
    } finally {
      setSending(false);
    }
  };

  const field =
    "mt-2 h-14 w-full rounded-2xl border border-paper-line bg-white px-4 text-base outline-offset-2 focus:border-ink";

  return (
    <>
      <Button variant="ink" large onClick={() => { setError(""); setOpen(true); }} aria-haspopup="dialog">Kirim pesan</Button>
      <dialog
        ref={dlg}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dlg.current && setOpen(false)}
        aria-labelledby="form-judul"
        className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-[min(32rem,100%)] overflow-y-auto bg-paper p-6 text-ink md:p-10"
      >
        <div className="flex items-center justify-between">
          <h3 id="form-judul" className="font-display text-4xl">Kirim <span className="font-serif-i">pesan</span></h3>
          <button type="button" onClick={() => setOpen(false)} aria-label="Tutup form" className="grid h-11 w-11 place-items-center rounded-full border border-ink/30 text-lg hover:bg-ink hover:text-paper">✕</button>
        </div>
        <form onSubmit={submit} className="mt-8 space-y-5">
          <label className="block text-sm font-semibold">Nama
            <input name="name" required autoComplete="name" className={field} placeholder="Nama lengkap" />
          </label>
          <label className="block text-sm font-semibold">Email
            <input name="email" type="email" required autoComplete="email" className={field} placeholder="nama@email.com" />
          </label>
          <label className="block text-sm font-semibold">Subjek
            <input name="subjek" className={field} placeholder="Topik pesan" />
          </label>
          <label className="block text-sm font-semibold">Pesan
            <textarea name="message" required rows={5} className={`${field} h-auto py-3`} placeholder="Ceritakan kebutuhan Anda" />
          </label>
          <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
          {SITE_KEY && open && <ReCAPTCHA key={captchaKey} sitekey={SITE_KEY} theme="light" onChange={setToken} onExpired={() => setToken(null)} />}
          {error && (
            <p role="alert" className="rounded-2xl border border-ink/30 bg-paper-2 px-4 py-3 text-sm font-semibold">
              {error}
            </p>
          )}
          <Button type="submit" variant="ink" large disabled={sending || (!!SITE_KEY && !token)} className="w-full disabled:opacity-50">
            {sending ? "Mengirim…" : "Kirim pesan"}
          </Button>
        </form>
      </dialog>
    </>
  );
}
