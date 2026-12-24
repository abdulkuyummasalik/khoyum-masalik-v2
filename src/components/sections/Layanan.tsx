import Link from "next/link";
import { ParallaxLayer } from "@/components/motion/ParallaxLayer";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Tag } from "@/components/ui/Chip";
import { Topbar } from "@/components/ui/Topbar";
import { getServices } from "@/lib/content";
import { SERVICES } from "@/lib/site";

type Panel = { title: string; desc: string; tags: string[]; highlight?: boolean; href?: string };
const hrefOf = (link?: string) => {
  const l = link?.trim();
  if (!l || l === "#") return "/#kontak";
  return l.startsWith("#") ? `/${l}` : l;
};

export async function Layanan({ index = 5 }: { index?: number } = {}) {
  // Data CMS dipakai bila ada; hanya satu layanan yang disorot. Kosong → konstanta (lihat catatan di site.ts).
  const cms = await getServices();
  const fromCms: Panel[] = cms
    .filter((s) => s.title && s.desc)
    .map((s) => ({ title: s.title as string, desc: s.desc as string, tags: s.chips ?? [], highlight: s.highlighted === true, href: hrefOf(s.link) }));
  const firstHi = fromCms.findIndex((p) => p.highlight);
  fromCms.forEach((p, i) => { if (p.highlight && i !== firstHi) p.highlight = false; });
  const panels: Panel[] = (fromCms.length ? fromCms : [...SERVICES]).slice(0, 8);

  return (
    <section id="layanan" data-m="layers" className="relative overflow-clip bg-ink py-24 md:py-36">
      <ParallaxLayer decor depth={-0.5} rotate={30} lite className="absolute -right-28 top-16 h-[360px] w-[360px] rounded-full border border-signal/25" />
      <div className="container-km relative">
        <Topbar index={index} label="Layanan" meta="Apa yang bisa saya bantu" />
        <ParallaxLayer depth={0.28} lite>
          <SplitHeading
            parts={[{ text: "Layanan" }, { text: "saya", kind: "serif" }]}
            className="mt-12 text-[clamp(3.5rem,10.8vw,156px)] md:mt-16"
          />
        </ParallaxLayer>
        <ul data-m="stack" className="m-stack mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 md:mt-20">
          {panels.map((p, i) => (
            <li key={p.title} data-m-item style={{ "--i": i } as React.CSSProperties}>
              <Link
                href={p.href ?? "/#kontak"}
                className={`group relative flex min-h-[480px] flex-col rounded-3xl p-7 transition duration-300 hover:-translate-y-2 focus-visible:-translate-y-2 ${
                  p.highlight ? "bg-signal text-ink" : "border border-line bg-ink-2 text-paper"
                }`}
              >
                <span aria-hidden data-m-dim className="m-stack-dim pointer-events-none absolute inset-0 rounded-3xl bg-ink opacity-0" />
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
