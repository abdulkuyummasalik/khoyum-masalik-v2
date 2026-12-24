import { HeroPortrait } from "@/components/HeroPortrait";
import { Button } from "@/components/ui/Button";
import { ParallaxLayer } from "@/components/motion/ParallaxLayer";
import { VelocityMarquee } from "@/components/ui/VelocityMarquee";
import { layerAttrs } from "@/lib/layer-attrs";
import type { Landing } from "@/lib/content";
import { HERO_DEFAULTS as D, NAMES, SITE } from "@/lib/site";

const NAME_SIZE = "text-[clamp(96px,22vw,320px)] tracking-[0.012em]";

/** Satu kata/frasa bercetak miring: ditandai *seperti ini* di CMS; bila tanpa tanda, memakai kata bawaan. */
function Description({ text }: { text: string }) {
  const m = text.match(/\*([^*]+)\*/);
  if (m && m.index !== undefined) {
    return (
      <>
        {text.slice(0, m.index)}
        <em className="font-serif-i text-[1.15em] text-paper">{m[1]}</em>
        {text.slice(m.index + m[0].length)}
      </>
    );
  }
  const i = text.indexOf(D.emphasis);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <em className="font-serif-i text-[1.15em] text-paper">{D.emphasis}</em>
      {text.slice(i + D.emphasis.length)}
    </>
  );
}

/** Nama besar per huruf (topeng): tiap huruf naik saat koreografi masuk (CSS .m-ch-in, lihat globals.css). Terbaca penuh tanpa JS. */
function Chars({ text, from = 0 }: { text: string; from?: number }) {
  return (
    <>
      {Array.from(text).map((c, i) => (
        <span key={i} className="m-ch">
          <span className="m-ch-in" style={{ "--ci": from + i } as React.CSSProperties}>{c === " " ? "\u00A0" : c}</span>
        </span>
      ))}
    </>
  );
}

/** Elemen dekoratif hero (aria-hidden, tanpa pointer, posisi absolut di dalam hero ber-overflow-hidden → tanpa CLS). */
function HeroDecor() {
  const chip = "label-mono absolute z-[25] hidden whitespace-nowrap text-paper/70 md:block";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[25]">
      <ParallaxLayer decor depth={-0.55} x={-0.35} rotate={-9} fade={0.7} className={`${chip} left-[5%] top-[16%]`}>(01) Bogor</ParallaxLayer>
      <ParallaxLayer decor depth={-0.85} x={0.4} rotate={10} fade={0.7} className={`${chip} right-[6%] top-[22%]`}>IBM Maximo</ParallaxLayer>
      <ParallaxLayer decor depth={0.45} x={-0.5} rotate={7} fade={0.7} className={`${chip} left-[8%] top-[60%]`}>UAT / SIT</ParallaxLayer>
      <ParallaxLayer decor depth={-0.35} x={0.55} rotate={-12} fade={0.7} className={`${chip} right-[7%] top-[64%]`}>Full-stack</ParallaxLayer>
      <ParallaxLayer decor depth={0.7} x={0.3} rotate={40} scale={0.4} className="absolute left-[16%] top-[34%] hidden h-20 w-20 rounded-full border border-signal/60 md:block" />
      <ParallaxLayer decor depth={-0.6} x={-0.2} className="absolute right-[18%] top-[48%] hidden h-2.5 w-2.5 rounded-full bg-signal md:block" />
      <ParallaxLayer decor depth={-0.4} x={0.5} rotate={-25} className="absolute left-[3%] top-[44%] hidden h-px w-24 bg-signal/70 md:block" />
      <ParallaxLayer decor depth={0.55} x={-0.4} rotate={30} className="absolute right-[4%] top-[40%] hidden h-14 w-14 border border-paper/20 md:block" />
    </div>
  );
}

/** Hero: KHOYUM (belakang) · portrait · MASALIK (depan), dua blok teks di pinggang, marquee signal di dasar. */
export function Hero({ hero }: { hero: NonNullable<Landing["hero"]> }) {
  const [first = D.firstName, ...rest] = (hero.name || `${D.firstName} ${D.lastName}`).trim().split(/\s+/);
  const last = rest.join(" ") || D.lastName;
  const role = hero.title || D.role;
  const desc = hero.headline || D.description;
  const status = hero.status || D.status;
  const portrait = hero.avatarUrl ? (hero.avatarUrl === "/km.png" ? D.portrait : hero.avatarUrl) : D.portrait;

  return (
    <section id="beranda" data-m="hero" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink">
      <div
        data-m-layer="glow"
        {...layerAttrs({ depth: 0.25, scale: 0.5 })}
        className="pointer-events-none absolute left-1/2 top-[38%] h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40"
        style={{ background: "radial-gradient(closest-side, var(--signal), transparent)" }}
        aria-hidden
      />

      <div className="relative flex flex-1 flex-col">
        <h1 className="sr-only">{`${NAMES.primary} (${NAMES.display})`}</h1>
        <p className="sr-only">{SITE.intro}</p>

        <div className="relative mx-auto mt-24 flex w-full max-w-[1440px] flex-1 flex-col items-center md:mt-28" style={{ minHeight: "min(70svh, 760px)" }}>
          <HeroDecor />
          {/* Nama belakang */}
          <p data-m-layer="back" {...layerAttrs({ depth: -0.38, scale: 0.12, lite: true })} aria-hidden className={`font-display relative z-0 select-none text-paper ${NAME_SIZE}`}>
            <Chars text={first} />
          </p>
          {/* Portrait di antara */}
          <div
            data-m-layer="mid"
            {...layerAttrs({ depth: 0.12, scale: 0.08, lite: true })}
            className="pointer-events-none absolute bottom-0 left-1/2 z-10 aspect-[531/708] h-[72%] -translate-x-1/2 md:h-[96%]"
          >
            <div data-m-tilt data-m-in="portrait" className="relative h-full w-full">
              <HeroPortrait src={portrait} alt={`Foto ${NAMES.primary}, ${role}`} />
              <div className="absolute inset-x-0 bottom-0 h-1/6 bg-gradient-to-t from-ink to-transparent" aria-hidden />
            </div>
          </div>
          {/* Nama depan */}
          <p
            data-m-layer="front"
            {...layerAttrs({ depth: 0.34, lite: true })}
            aria-hidden
            className={`font-display relative z-20 -mt-[0.14em] select-none text-signal md:mt-[0.02em] ${NAME_SIZE}`}
          >
            <Chars text={last} from={3} />
          </p>
        </div>

        {/* Dua blok di pinggang */}
        <div data-m-layer="copy" className="container-km relative z-30 grid gap-8 pb-10 pt-6 md:grid-cols-2 md:items-end md:pb-14">
          <div data-m-in="copy" {...layerAttrs({ depth: -0.1, x: -0.7, fade: 0.9 })} style={{ "--d": 0 } as React.CSSProperties} className="max-w-md">
            <p className="label-mono mb-3 text-signal">{role}</p>
            <p className="text-[15px] leading-relaxed text-paper/80 md:text-[17px]">
              <Description text={desc} />
            </p>
          </div>
          <div data-m-in="copy" {...layerAttrs({ depth: -0.1, x: 0.7, fade: 0.9 })} style={{ "--d": 1 } as React.CSSProperties} className="flex flex-col gap-5 md:items-end md:text-right">
            <div>
              <p className="label-mono text-mute">{D.location}</p>
              <p className="mt-2 flex items-center gap-2 text-sm text-paper/80 md:justify-end">
                <span className="relative flex h-2 w-2" aria-hidden>
                  <span className="absolute inline-flex h-full w-full rounded-full bg-volt opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-volt" />
                </span>
                {status}
              </p>
            </div>
            <Button href={D.cta.href} variant="acc" large data-magnetic>{D.cta.label}</Button>
          </div>
        </div>
      </div>

      <VelocityMarquee layer="marquee" layerProps={layerAttrs({ depth: -0.12 })} className="relative z-30 bg-signal py-3 text-ink md:py-4" direction={-1} speed={60}>
        {D.marquee.map((m) => (
          <span key={m} className="font-display flex items-center px-6 text-3xl md:text-5xl">
            {m}
            <span aria-hidden className="pl-12 text-2xl md:text-4xl">✦</span>
          </span>
        ))}
      </VelocityMarquee>
      <span className="sr-only">{SITE.jobTitle}</span>
    </section>
  );
}
