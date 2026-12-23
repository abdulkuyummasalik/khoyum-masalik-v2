import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Marquee } from "@/components/ui/Marquee";

export const metadata: Metadata = { title: "404", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <section className="flex min-h-screen flex-col justify-between bg-ink">
      <div className="container-km flex flex-1 flex-col justify-center py-24">
        <h1 className="font-display text-[clamp(8rem,32vw,26rem)] text-signal">404</h1>
        <p className="font-serif-i -mt-2 text-[clamp(2rem,5vw,4rem)]">Halaman ini hilang arah.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button href="/" variant="acc" large>Kembali ke beranda</Button>
          <Button href="/projects" variant="ghost-d" large>Lihat proyek</Button>
        </div>
      </div>
      <Marquee className="bg-paper py-4 text-ink" duration={30}>
        <span className="font-display px-8 text-4xl">Tersesat ✦ Tidak masalah ✦ Ayo kembali ✦</span>
      </Marquee>
    </section>
  );
}
