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
    <section id="tentang" className="bg-paper py-24 text-ink md:py-36">
      <div className="container-km">
        <Topbar index={index} label="Tentang" meta="Profil singkat" tone="light" />
        <SplitHeading
          parts={[...D.statement]}
          scrub
          className="mt-12 text-[clamp(2.75rem,7.5vw,108px)] md:mt-16"
        />
        <div className="mt-16 grid gap-10 md:mt-24 md:grid-cols-4 md:gap-8">
          <div className="space-y-4 text-[15px] leading-relaxed text-paper-mute md:text-[17px]">
            {(story.length ? story : [...D.story]).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {stats.map((s) => (
            <div key={s.label} className="border-t border-ink/20 pt-5">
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
