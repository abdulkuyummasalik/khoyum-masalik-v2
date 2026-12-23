"use client";
// Guard login: tidak merender apa pun dari admin sampai status Firebase Auth diketahui (tanpa flash konten).
// Belum login / sesi kedaluwarsa / dicabut → /login?next=<path>.
import { onAuthStateChanged } from "firebase/auth";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase-auth";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<"loading" | "in" | "out">("loading");

  useEffect(() => {
    // Auth tidak aktif (env Firebase kosong): anggap belum login supaya diarahkan ke /login, bukan crash.
    if (!auth) {
      const t = setTimeout(() => setState("out"), 0);
      return () => clearTimeout(t);
    }
    return onAuthStateChanged(auth, (u) => setState(u ? "in" : "out"));
  }, []);

  useEffect(() => {
    if (state === "out") router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [state, pathname, router]);

  if (state !== "in") {
    return (
      <div className="grid min-h-screen place-items-center" role="status" aria-label="Memeriksa sesi login">
        <div className="size-8 animate-spin rounded-full border-2 border-white/15 border-t-signal" />
      </div>
    );
  }
  return children;
}
