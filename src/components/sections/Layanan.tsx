import Link from "next/link";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Tag } from "@/components/ui/Chip";
import { Topbar } from "@/components/ui/Topbar";
import { getServices } from "@/lib/content";
import { SERVICES } from "@/lib/site";

type Panel = { title: string; desc: string; tags: string[]; highlight?: boolean };

export async function Layanan() {
  // CMS dipakai hanya bila memuat layanan Maximo; selain itu konstanta (lihat catatan di site.ts).
  const cms = await getServices();
  const fromCms: Panel[] = cms
    .filter((s) => s.title && s.desc)
    .map((s) => ({ title: s.title as string, desc: s.desc as string, tags: s.chips ?? [], highlight: /maximo/i.test(s.title ?? "") }));
  const panels = (fromCms.length >= 4 && fromCms.some((p) => p.highlight) ? fromCms : SERVICES).slice(0, 4);

  return (
    <section id="layanan" className="bg-ink py-24 md:py-36">
      <div className="container-km">
        <Topbar index={5} label="Layanan" meta="Apa yang bisa saya bantu" />
        <SplitHeading
          parts={[{ text: "Layanan" }, { text: "saya", kind: "serif" }]}
          className="mt-12 text-[clamp(3.5rem,10.8vw,156px)] md:mt-16"
        />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 md:mt-20">
          {panels.map((p, i) => (
            <li key={p.title}>
              <Link
                href="/#kontak"
                className={`group relative flex min-h-[480px] flex-col rounded-3xl p-7 transition duration-300 hover:-translate-y-2 focus-visible:-translate-y-2 ${
                  p.highlight ? "bg-signal text-ink" : "border border-line bg-ink-2 text-paper"
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className="font-display text-[88px] leading-none">{String(i + 1).padStart(2, "0")}</span>
                  <span
                    aria-hidden
                    className={`grid h-12 w-12 place-items-center rounded-full border text-xl transition-transform duration-300 group-hover:rotate-45 group-focus-visible:rotate-45 ${
                      p.highlight ? "border-ink/40" : "border-paper/30"
                    }`}
                  >
                    →
                  </span>
                </div>
                <div className="mt-auto">
                  <h3 className="font-display text-[clamp(1.75rem,2.4vw,34px)] leading-[1.02]">{p.title}</h3>
                  <p className={`mt-4 text-[15px] leading-relaxed ${p.highlight ? "text-ink/80" : "text-mute"}`}>{p.desc}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {p.tags.map((t) => (
                      <Tag key={t}>{t}</Tag>
                    ))}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
