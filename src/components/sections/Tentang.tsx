import { ParallaxLayer } from "@/components/motion/ParallaxLayer";
import { layerAttrs } from "@/lib/layer-attrs";
import { CountUp } from "@/components/ui/CountUp";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Topbar } from "@/components/ui/Topbar";
import { getAbout } from "@/lib/content";
import { ABOUT_DEFAULTS as D } from "@/lib/site";

type Stat = { value?: number; text?: string; suffix?: string; label: string };

export async function Tentang({ index = 1 }: { index?: number } = {}) {
  const about = await getAbout();
  const story = [about.profile?.p1, about.profile?.p2].filter((s): s is string => !!s?.trim());
  const cms = (about.stats ?? []).slice(0, 3);
  const stats: Stat[] =
    cms.length === 3 && cms.every((s) => typeof s.n === "number" && s.l)
      ? cms.map((s) => ({ value: s.n as number, label: s.l as string }))
      : [...D.stats];

  return (
    <section id="tentang" data-m="layers" className="relative overflow-clip bg-paper py-24 text-ink md:py-36">
      <ParallaxLayer decor depth={0.6} rotate={30} lite className="absolute -right-32 top-20 h-[440px] w-[440px] rounded-full border border-ink/10" />
      <ParallaxLayer decor depth={-0.4} x={0.6} rotate={-18} className="absolute left-[6%] top-[46%] hidden h-px w-40 bg-ink/20 md:block" />
      <div className="container-km relative">
        <Topbar index={index} label="Tentang" meta="Profil singkat" tone="light" />
        <ParallaxLayer depth={0.1} lite>
          <SplitHeading
            parts={[...D.statement]}
            scrub
            className="mt-12 text-[clamp(2.75rem,7.5vw,108px)] md:mt-16"
          />
        </ParallaxLayer>
        <div className="mt-16 grid gap-10 md:mt-24 md:grid-cols-4 md:gap-8">
          <div {...layerAttrs({ depth: 0.22, lite: true })} className="space-y-4 text-[15px] leading-relaxed text-paper-mute md:text-[17px]">
            {(story.length ? story : [...D.story]).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {stats.map((s, i) => (
            <div key={s.label} {...layerAttrs({ depth: -(0.18 + i * 0.12) })} className="border-t border-ink/20 pt-5">
              <p className="font-display text-[clamp(4rem,9.2vw,132px)]">
                {typeof s.value === "number" ? <CountUp value={s.value} suffix={s.suffix} /> : s.text}
              </p>
              <p className="label-mono mt-3 text-paper-mute">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
