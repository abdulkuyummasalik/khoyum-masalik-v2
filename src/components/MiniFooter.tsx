import Link from "next/link";
import { SITE } from "@/lib/site";

/** Footer mini signal untuk halaman dalam: ajakan ke #kontak di beranda. */
export function MiniFooter() {
  return (
    <footer className="border-t border-ink/30 bg-signal text-ink">
      <div className="container-km py-16 md:py-24">
        <Link href="/#kontak" className="group flex flex-wrap items-baseline gap-x-6 rounded-xl">
          <span className="font-display text-[clamp(3rem,10vw,150px)] leading-[0.95]">Ayo ngobrol</span>
          <span aria-hidden className="font-display text-[clamp(3rem,10vw,150px)] leading-[0.95] transition-transform duration-300 group-hover:translate-x-3">→</span>
        </Link>
        <div className="label-mono mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-ink/30 pt-6">
          <span>© {new Date().getFullYear()} {SITE.name}</span>
          <Link href="/" className="inline-flex min-h-11 items-center underline underline-offset-4">Kembali ke beranda</Link>
        </div>
      </div>
    </footer>
  );
}
