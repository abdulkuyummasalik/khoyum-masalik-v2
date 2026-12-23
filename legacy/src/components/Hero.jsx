import { ArrowDown, ArrowUpRight, FileText, Mail } from "lucide-react";
import { useSettings } from "../context/SettingsContext";
import { optimizedAvatar } from "../lib/image";

const STACK = ["Go", "React", "Laravel", "PostgreSQL", "IBM Maximo"];

const rise = (n) => ({ "--km-delay": `${n * 90}ms` });

const Hero = () => {
  const { landing } = useSettings();
  const heroData = landing?.hero;
  const name = heroData?.name || "Khoyum Masalik";
  const title = heroData?.title || "Software Engineer";
  const email = heroData?.email || "abdulkuyummasalik@gmail.com";
  const status = heroData?.status || "Application Developer · IBM Maximo — PT. Anagile Kharisma Utama";
  const cvId = landing?.resume?.googleDriveId || "1CGPTaiaD5y3ZHa7e4zaVy7-3jkgxHIXp";
  const avatar = optimizedAvatar(heroData?.avatarUrl || "/km.png");

  const goTo = (e, id) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative flex min-h-screen w-full items-center text-foreground scroll-mt-28 pt-28 pb-16 md:pt-32"
    >
      <div className="km-container-wide relative z-10 grid w-full items-center gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-7">
          <p className="km-label">
            <span className="km-dot" aria-hidden /> {status}
          </p>

          <h1
            id="hero-title"
            className="mt-6 font-heading font-semibold leading-[0.95] tracking-tight text-[clamp(2.75rem,8vw,6.25rem)]"
          >
            {name}
            <span className="block text-muted-foreground">{title}<span className="text-[var(--km-accent)]">.</span></span>
          </h1>

          <p
            className="mt-8 max-w-xl text-base leading-relaxed text-foreground/75 md:text-lg"
          >
            {heroData?.headline ||
              "Saya membangun aplikasi web yang andal dan terukur — dari backend, database, hingga antarmuka — dan mendampingi migrasi sistem enterprise."}
          </p>

          <div className="km-rise mt-10 flex flex-wrap items-center gap-3" style={rise(3)}>
            <a href="#projects" onClick={(e) => goTo(e, "projects")} className="km-btn km-btn-primary">
              Lihat Proyek <ArrowDown className="h-4 w-4" aria-hidden />
            </a>
            <a href={`mailto:${email}`} className="km-btn km-btn-ghost">
              <Mail className="h-4 w-4" aria-hidden /> Hubungi Saya
            </a>
            <a
              href={`https://drive.google.com/file/d/${cvId}/view`}
              target="_blank"
              rel="noopener noreferrer"
              className="km-btn km-btn-ghost"
            >
              <FileText className="h-4 w-4" aria-hidden /> Unduh CV
            </a>
          </div>

          <ul className="km-rise mt-12 flex flex-wrap gap-2" style={rise(4)} aria-label="Teknologi utama">
            {STACK.map((s) => (
              <li key={s} className="km-chip">{s}</li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-5">
          <figure className="relative mx-auto w-full max-w-sm md:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-foreground/10 bg-card">
              <img
                src={avatar}
                alt={`Foto ${name}, ${title}`}
                width={800}
                height={1000}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-top"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent" aria-hidden />
            </div>
            <figcaption className="absolute -bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-foreground/10 bg-background/90 px-4 py-3 backdrop-blur">
              <span className="km-label">Bogor, Indonesia</span>
              <a
                href="https://www.linkedin.com/in/khoyummasalik"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-foreground/80 hover:text-[var(--km-accent)]"
              >
                LinkedIn <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
};

export default Hero;
