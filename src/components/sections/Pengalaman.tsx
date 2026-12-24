import Image from "next/image";
import { ParallaxLayer } from "@/components/motion/ParallaxLayer";
import { layerAttrs } from "@/lib/layer-attrs";
import { Button } from "@/components/ui/Button";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Topbar } from "@/components/ui/Topbar";
import { cvUrl, getExperience, getLanding } from "@/lib/content";

const isCurrent = (period?: string) => /sekarang|present|now/i.test(period ?? "");
const initials = (name = "") =>
  name.replace(/^PT\.?\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export async function Pengalaman({ index = 4 }: { index?: number } = {}) {
  const [rows, landing] = await Promise.all([getExperience(), getLanding()]);
  const cv = cvUrl(landing);

  return (
    <section id="pengalaman" data-m="layers" className="relative overflow-clip bg-paper py-24 text-ink md:py-36">
      <ParallaxLayer decor depth={0.55} rotate={-30} lite className="absolute -left-28 top-24 h-[380px] w-[380px] rounded-full border border-ink/10" />
      <div className="container-km relative">
        <Topbar index={index} label="Pengalaman" meta={rows.length ? `${rows.length} catatan` : undefined} tone="light" />
        <div className="mt-12 flex flex-col gap-8 md:mt-16 md:flex-row md:items-end md:justify-between">
          <ParallaxLayer depth={0.25} lite>
            <SplitHeading
              parts={[{ text: "Jejak" }, { text: "karier", kind: "mark" }]}
              className="text-[clamp(3.5rem,10.8vw,156px)]"
            />
          </ParallaxLayer>
          {cv && (
            <ParallaxLayer depth={-0.25} className="shrink-0 self-start md:self-auto">
              <Button href={cv} variant="ink" large data-magnetic target="_blank" rel="noopener noreferrer">
                Unduh CV
              </Button>
            </ParallaxLayer>
          )}
        </div>

        <ul data-m="timeline" className="relative mt-12 border-t border-paper-line md:mt-20">
          {rows.length > 0 && (
            <>
              <span aria-hidden className="pointer-events-none absolute bottom-0 left-9 top-0 w-px -translate-x-1/2 bg-paper-line" />
              <span aria-hidden data-m-line className="m-tl-line pointer-events-none absolute bottom-0 left-9 top-0 w-0.5 -translate-x-1/2 bg-signal" />
            </>
          )}
          {rows.length ? (
            rows.map((e) => (
              <li key={e.id} data-m-row className="relative grid grid-cols-[72px_1fr] items-center gap-x-5 gap-y-2 border-b border-paper-line py-7 md:grid-cols-[72px_1fr_auto] md:gap-x-8 md:py-9">
                <div data-m-logo {...layerAttrs({ depth: -0.12 })} className="relative grid h-[72px] w-[72px] place-items-center overflow-hidden rounded-2xl border border-paper-line bg-white">
                  {e.logo ? (
                    <Image src={e.logo} alt={`Logo ${e.company}`} width={72} height={72} loading="lazy" className="h-full w-full object-contain p-2" />
                  ) : (
                    <span className="font-display text-2xl text-ink/70" aria-hidden>{initials(e.company)}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-[clamp(1.6rem,3.2vw,44px)] leading-[1.02]">{e.company}</h3>
                  <p className="mt-1.5 font-semibold text-paper-mute">{e.role}</p>
                </div>
                <div className="col-span-2 flex items-center gap-3 md:col-span-1 md:flex-col md:items-end md:gap-2">
                  <p className="label-mono text-paper-mute">{e.period}</p>
                  {isCurrent(e.period) && (
                    <span className="label-mono rounded-full bg-signal px-3 py-1 text-ink">Sekarang</span>
                  )}
                </div>
              </li>
            ))
          ) : (
            <li className="border-b border-paper-line py-10 text-paper-mute">Riwayat pengalaman segera hadir.</li>
          )}
        </ul>
      </div>
    </section>
  );
}
