"use client";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

/** Penangkap error render untuk seluruh rute (situs, login, admin). */
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="flex min-h-[70vh] flex-col justify-center bg-ink py-24">
      <div className="container-km">
        <p className="label-mono text-signal">Kesalahan</p>
        <h1 className="font-display mt-4 text-[clamp(3rem,10vw,9rem)] leading-[0.9]">
          Ada yang <span className="font-serif-i text-signal">tersendat.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-mute">
          Halaman ini gagal dimuat. Coba lagi, atau kembali ke beranda. Bila terus terjadi, kabari saya lewat email di footer.
        </p>
        {error.digest && <p className="label-mono mt-4 text-mute">Kode: {error.digest}</p>}
        <div className="mt-10 flex flex-wrap gap-3">
          <Button variant="acc" large onClick={reset}>Coba lagi</Button>
          <Button href="/" variant="ghost-d" large>Kembali ke beranda</Button>
        </div>
      </div>
    </section>
  );
}
