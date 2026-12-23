"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signInWithEmailAndPassword } from "firebase/auth";
import { useEffect, useState } from "react";
import { Toaster, toast } from "sonner";
import { auth } from "@/lib/firebase-auth";

/** Tujuan setelah login (?next=): hanya path internal (cegah open-redirect). */
function destination() {
  const q = new URLSearchParams(window.location.search);
  const from = q.get("next") ?? q.get("from") ?? "";
  // Hanya path internal: tolak "//host", "/\\host" (browser menganggap "\\" = "/"), dan URL absolut.
  if (!/^\/(?![\\/])/.test(from)) return "/admin";
  try {
    const u = new URL(from, window.location.origin);
    return u.origin === window.location.origin ? u.pathname + u.search + u.hash : "/admin";
  } catch {
    return "/admin";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => (auth ? onAuthStateChanged(auth, (u) => { if (u) router.replace(destination()); }) : undefined), [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("Login berhasil!");
      router.replace(destination());
    } catch {
      toast.error("Gagal login. Periksa kembali email dan password Anda.");
    } finally {
      setBusy(false);
    }
  };

  const input = "mt-2 h-14 w-full rounded-[14px] border border-paper-line bg-paper-2 px-4 text-base text-ink outline-none transition focus:border-ink";
  return (
    <>
      <Toaster position="top-center" />
      <div className="grid min-h-screen md:grid-cols-2">
      <section className="relative flex flex-col justify-between overflow-hidden bg-ink p-[clamp(1.5rem,4vw,3.5rem)] text-paper">
        <div aria-hidden className="pointer-events-none absolute -left-1/4 top-1/4 h-[70vmin] w-[70vmin] rounded-full opacity-40" style={{ background: "radial-gradient(circle, var(--signal), transparent 65%)" }} />
        <Link href="/" className="label-mono relative inline-flex min-h-11 items-center underline-offset-4 hover:underline">← Kembali ke beranda</Link>
        <h1 className="font-display relative text-[clamp(4rem,12vw,190px)] leading-[0.9]">
          Masuk <span className="font-serif-i text-signal">admin</span>
        </h1>
        <p className="label-mono relative text-mute">Area pengelola konten · khusus pemilik situs</p>
      </section>
      <section className="flex items-center bg-paper p-[clamp(1.5rem,4vw,3.5rem)] text-ink">
        <form onSubmit={submit} className="mx-auto w-full max-w-md" noValidate>
          <h2 className="font-display text-4xl">Login</h2>
          <div className="mt-10">
            <label htmlFor="email" className="label-mono">Email</label>
            <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
          </div>
          <div className="mt-6">
            <label htmlFor="password" className="label-mono">Password</label>
            <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
          </div>
          <button type="submit" disabled={busy || !email || !password} className="mt-10 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ink px-7 font-semibold text-paper transition hover:bg-ink-2 disabled:opacity-50">
            {busy ? "Memproses…" : "Masuk"} <span aria-hidden>→</span>
          </button>
        </form>
      </section>
      </div>
    </>
  );
}
