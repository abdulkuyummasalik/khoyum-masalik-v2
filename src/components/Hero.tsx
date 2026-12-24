import { HeroPortrait } from "@/components/HeroPortrait";
import { Button } from "@/components/ui/Button";
import { VelocityMarquee } from "@/components/ui/VelocityMarquee";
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
        className="pointer-events-none absolute left-1/2 top-[38%] h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40"
        style={{ background: "radial-gradient(closest-side, var(--signal), transparent)" }}
        aria-hidden
      />

      <div className="relative flex flex-1 flex-col">
        <h1 className="sr-only">{`${NAMES.primary} (${NAMES.display})`}</h1>
        <p className="sr-only">{SITE.intro}</p>

        <div className="relative mx-auto mt-24 flex w-full max-w-[1440px] flex-1 flex-col items-center md:mt-28" style={{ minHeight: "min(70svh, 760px)" }}>
          {/* Nama belakang */}
          <p data-m-layer="back" aria-hidden className={`font-display relative z-0 select-none text-paper ${NAME_SIZE}`}>
            <Chars text={first} />
          </p>
          {/* Portrait di antara */}
          <div
            data-m-layer="mid"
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
            aria-hidden
            className={`font-display relative z-20 -mt-[0.14em] select-none text-signal md:mt-[0.02em] ${NAME_SIZE}`}
          >
            <Chars text={last} from={3} />
          </p>
        </div>

        {/* Dua blok di pinggang */}
        <div data-m-layer="copy" className="container-km relative z-30 grid gap-8 pb-10 pt-6 md:grid-cols-2 md:items-end md:pb-14">
          <div data-m-in="copy" style={{ "--d": 0 } as React.CSSProperties} className="max-w-md">
            <p className="label-mono mb-3 text-signal">{role}</p>
            <p className="text-[15px] leading-relaxed text-paper/80 md:text-[17px]">
              <Description text={desc} />
            </p>
          </div>
          <div data-m-in="copy" style={{ "--d": 1 } as React.CSSProperties} className="flex flex-col gap-5 md:items-end md:text-right">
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

      <VelocityMarquee layer="marquee" className="relative z-30 bg-signal py-3 text-ink md:py-4" direction={-1} speed={60}>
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
