import { BackToTop, ContactDrawer, EmailCopy } from "@/components/ContactActions";
import { ParallaxLayer } from "@/components/motion/ParallaxLayer";
import { Button } from "@/components/ui/Button";
import { AccentPicker } from "@/components/AccentPicker";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Topbar } from "@/components/ui/Topbar";
import { getLanding } from "@/lib/content";
import { resolveSocials } from "@/lib/socials";
import { SITE } from "@/lib/site";

export async function Kontak({ index = 10 }: { index?: number } = {}) {
  const landing = await getLanding();
  const email = landing.contact?.email || landing.hero?.email || SITE.email;
  const socials = resolveSocials(landing);
  const wa = socials.find((s) => s.key === "whatsapp");
  const formspreeId = landing.contact?.formspreeId;

  return (
    <footer id="kontak" data-m="layers" className="relative overflow-hidden bg-signal pb-10 pt-24 text-ink md:pt-32">
      <ParallaxLayer decor depth={0.5} rotate={25} lite className="absolute -left-32 top-24 h-[520px] w-[520px] rounded-full border border-ink/10" />
      <div data-m="rise" className="container-km relative">
        <Topbar index={index} label="Kontak" meta="Terbuka untuk diskusi" tone="signal" />

        <div className="mt-12 flex flex-col gap-10 md:mt-16 md:flex-row md:items-end md:justify-between">
          <ParallaxLayer depth={0.18} lite>
            <SplitHeading
              parts={[{ text: "Ayo" }, { text: "ngobrol.", kind: "italic" }]}
              className="text-[clamp(5rem,17vw,260px)] leading-[0.85]"
            />
          </ParallaxLayer>
          {wa && (
            <ParallaxLayer depth={-0.4} rotate={10} lite className="shrink-0">
            <a
              href={wa.href}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic
              data-cursor="BUKA"
              className="grid h-44 w-44 shrink-0 place-items-center rounded-full bg-ink text-center text-paper transition-transform duration-300 hover:scale-105 md:h-52 md:w-52"
            >
              <span className="font-semibold">Hubungi saya <span aria-hidden>↗</span></span>
            </a>
            </ParallaxLayer>
          )}
        </div>

        <div className="mt-12 md:mt-16">
          <p className="label-mono mb-3">Email (klik untuk menyalin)</p>
          <EmailCopy email={email} />
          {formspreeId && (
            <div className="mt-8">
              <ContactDrawer formspreeId={formspreeId} />
            </div>
          )}
        </div>

        <ul className="mt-14 flex flex-wrap gap-3 border-t border-ink/30 pt-8">
          {socials.map((s) => (
            <li key={s.key}>
              <Button href={s.href} variant="ghost-l" arrow={false} target="_blank" rel={s.key === "whatsapp" ? "noopener noreferrer" : "me noopener noreferrer"}>
                {s.label} <span aria-hidden>↗</span>
              </Button>
            </li>
          ))}
        </ul>

        <AccentPicker tone="signal" className="mt-12" />

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4">
          <p className="label-mono">© {new Date().getFullYear()} {SITE.name}</p>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
