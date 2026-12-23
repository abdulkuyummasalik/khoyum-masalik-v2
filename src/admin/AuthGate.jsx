"use client";
// Guard login: tidak merender apa pun dari admin sampai status Firebase Auth diketahui
// (tanpa flash konten); belum login → /login?next=<path>.
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase-auth";

export default function AuthGate({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState("loading"); // loading | in | out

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
      <div className="min-h-screen bg-background flex items-center justify-center" role="status" aria-label="Memeriksa sesi login">
        <div className="w-8 h-8 rounded-full border-2 border-foreground/20 border-t-(--km-accent) animate-spin" />
      </div>
    );
  }
  return children;
}
