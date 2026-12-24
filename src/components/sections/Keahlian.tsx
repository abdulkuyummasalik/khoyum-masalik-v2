import { Topbar } from "@/components/ui/Topbar";
import { VelocityMarquee } from "@/components/ui/VelocityMarquee";
import { getExperience, getSkills, type SkillGroup } from "@/lib/content";
import { SKILLS_DEFAULTS as D } from "@/lib/site";

const find = (groups: SkillGroup[], re: RegExp) => groups.find((g) => re.test(g.title ?? ""))?.items ?? [];

export async function Keahlian({ index = 2 }: { index?: number } = {}) {
  const [skills, experience] = await Promise.all([getSkills(), getExperience()]);
  const groups = skills.skillGroups ?? [];

  // Skill Anagile/Maximo diambil dari entri pengalaman di CMS.
  const anagile = experience.find((e) => /anagile/i.test(e.company ?? ""))?.skills ?? [];
  const enterprise = [...new Set([...anagile, ...find(groups, /enterprise|qa/i)])];
  const tools = [...new Set([...find(groups, /tools/i), ...find(groups, /deploy|cloud/i)])];

  const cols = [
    { title: "Frontend", items: find(groups, /front/i) },
    { title: "Backend", items: find(groups, /back/i) },
    { title: "Data", items: find(groups, /data/i) },
    { title: "Enterprise & QA", items: enterprise.length ? enterprise : [...D.enterprise] },
  ];

  const titles = (skills.skills ?? []).map((s) => s.title).filter((t): t is string => !!t);
  const a = titles.length >= 4 ? titles.slice(0, 8) : [...D.marqueeA];
  const b = [...D.marqueeB];

  return (
    <section id="keahlian" className="overflow-hidden bg-signal py-20 text-ink md:py-28">
      <h2 className="sr-only">Keahlian</h2>
      <div className="container-km">
        <Topbar index={index} label="Keahlian" meta="Tumpukan teknologi" tone="signal" />
      </div>

      <div className="mt-10 select-none md:mt-14" aria-hidden>
        <VelocityMarquee direction={-1} speed={80} skew drift={90}>
          {a.map((t) => (
            <span key={t} className="font-display flex items-center whitespace-nowrap pr-10 text-[clamp(96px,15vw,215px)]">
              {t}
              <span className="pl-10 text-[0.5em]">✦</span>
            </span>
          ))}
        </VelocityMarquee>
        <VelocityMarquee direction={1} speed={70} skew drift={-90} className="-mt-2 md:-mt-4">
          {b.map((t) => (
            <span key={t} className="font-serif-i flex items-center whitespace-nowrap pr-10 text-[clamp(88px,14vw,200px)] leading-[1.05]">
              {t}
              <span className="pl-10 text-[0.45em] not-italic">✦</span>
            </span>
          ))}
        </VelocityMarquee>
      </div>

      <div className="container-km mt-16 md:mt-24">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {cols.map((c) => (
            <div key={c.title} className="border-t-2 border-ink pt-5">
              <h3 className="font-display text-3xl md:text-4xl">{c.title}</h3>
              <ul className="mt-5 space-y-1.5 text-[15px] font-semibold md:text-base">
                {c.items.length ? c.items.map((i) => <li key={i}>{i}</li>) : <li className="opacity-60">—</li>}
              </ul>
            </div>
          ))}
        </div>
        {tools.length > 0 && (
          <p className="label-mono mt-12 border-t border-ink/30 pt-5">
            Tools &amp; deploy: <span className="normal-case tracking-normal">{tools.join(" · ")}</span>
          </p>
        )}
      </div>
    </section>
  );
}
