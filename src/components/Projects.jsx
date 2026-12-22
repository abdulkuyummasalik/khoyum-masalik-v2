import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ExternalLink, Github } from "lucide-react";
import ElectricBorder from "./ElectricBorder";
import CardGlare from "./CardGlare";
import SectionHeader from "./SectionHeader";
import { getCollection } from "../lib/data";
import { responsive } from "../lib/image";
import { isHttpUrl } from "../lib/url";
const FeaturedSlider = ({ featuredProjects }) => {
  const [current, setCurrent] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const total = featuredProjects?.length || 0;
  const autoRef = useRef(null);
  const isPausedRef = useRef(false);

  const startAuto = useCallback(() => {
    clearInterval(autoRef.current);
    autoRef.current = setInterval(() => {
      if (!isPausedRef.current) {
        setCurrent((p) => (p + 1) % total);
        setAnimKey((k) => k + 1);
      }
    }, 4500);
  }, [total]);

  useEffect(() => {
    startAuto();
    return () => clearInterval(autoRef.current);
  }, [startAuto]);

  const go = (dir) => {
    setCurrent((p) => (p + dir + total) % total);
    setAnimKey((k) => k + 1);
    startAuto();
  };
  const goTo = (i) => {
    setCurrent(i);
    setAnimKey((k) => k + 1);
    startAuto();
  };

  if (!featuredProjects || featuredProjects.length === 0) return null;

  const proj = featuredProjects[current];

  return (
    <div
      className="relative w-full"
      onMouseEnter={() => {
        isPausedRef.current = true;
      }}
      onMouseLeave={() => {
        isPausedRef.current = false;
      }}
    >
      <style>{`
        @keyframes sliderIn {
          from { opacity: 0; transform: scale(1.06); }
          to   { opacity: 1; transform: scale(1); }
        }
        .slider-img { animation: sliderIn 0.55s cubic-bezier(0.25,0.46,0.45,0.94) forwards; }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .slide-content { animation: slideUp 0.45s ease forwards; animation-delay: 0.1s; opacity: 0; }
      `}</style>

      {/* ── Main Hero Card ──────────────────────────────────────────────── */}
      <div
        className="relative w-full rounded-2xl overflow-hidden"
        style={{
          aspectRatio: "16 / 7",
          minHeight: "240px",
          maxHeight: "520px",
          boxShadow:
            "0 40px 100px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.07)",
        }}
      >
        {/* BG image with animation */}
        <div key={animKey} className="absolute inset-0 slider-img">
          <img
            {...responsive(proj.image, [640, 960, 1280])}
            sizes="(min-width: 1024px) 64rem, 100vw"
            alt={proj.title}
            className="w-full h-full object-cover"
            draggable={false}
            loading="lazy"
            decoding="async"
            width={1280}
            height={560}
          />
        </div>

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent" />

        {/* Index badge — top left */}
        <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
          <span className="text-xs font-mono text-white/40 tracking-widest">
            {String(current + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </span>
        </div>

        {/* Tags — top right */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex gap-2 flex-wrap justify-end">
          {proj.tags.map((tag, ti) => (
            <span
              key={ti}
              className="text-xs px-2.5 py-1 rounded-full bg-black/50 border border-white/15 text-white/90 backdrop-blur-sm font-medium"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Content — bottom */}
        <div
          key={`content-${animKey}`}
          className="slide-content absolute bottom-0 inset-x-0 p-5 sm:p-8 md:p-10"
        >
          <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white leading-tight mb-2">
            {proj.title}
          </h3>
          <p className="text-sm sm:text-base text-white/55 leading-relaxed max-w-xl hidden sm:block">
            {proj.description}
          </p>
          <div className="mt-4 sm:mt-5 flex items-center gap-3 flex-wrap">
            {isHttpUrl(proj.liveUrl) && (
              <ElectricBorder
                color="#10b981"
                speed={1}
                chaos={0.1}
                style={{ borderRadius: 9999, display: "inline-block" }}
              >
                <a
                  href={proj.liveUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-(--km-accent) hover:brightness-110 !text-(--km-accent-fg) transition-colors text-sm font-semibold text-white"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Kunjungi</span>
                </a>
              </ElectricBorder>
            )}
            {isHttpUrl(proj.repoUrl) && (
              <ElectricBorder
                color="#3b82f6"
                speed={1}
                chaos={0.1}
                style={{ borderRadius: 9999, display: "inline-block" }}
              >
                <a
                  href={proj.repoUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-white/10 border border-white/15 hover:bg-white/20 transition-colors text-sm text-white"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>Kode</span>
                </a>
              </ElectricBorder>
            )}
            <ElectricBorder
              color="#f43f5e"
              speed={1}
              chaos={0.1}
              style={{ borderRadius: 9999, display: "inline-block", marginLeft: "auto" }}
            >
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-white/10 border border-white/20 hover:bg-white/20 transition-colors text-sm font-semibold text-white ml-auto"
              >
                <span>Lihat semua!</span>
              </Link>
            </ElectricBorder>
          </div>
        </div>

        {/* Nav buttons — overlay on image sides */}
        <button
          onClick={() => go(-1)}
          className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/50 hover:bg-black/80 border border-white/10 hover:border-white/30 backdrop-blur-sm flex items-center justify-center transition-all active:scale-90"
          aria-label="Previous"
        >
          <ArrowLeft className="w-4 h-4 text-white" />
        </button>
        <button
          onClick={() => go(1)}
          className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/50 hover:bg-black/80 border border-white/10 hover:border-white/30 backdrop-blur-sm flex items-center justify-center transition-all active:scale-90"
          aria-label="Next"
        >
          <ArrowRight className="w-4 h-4 text-white" />
        </button>
      </div>

      {/* ── Thumbnail Strip + Dots ──────────────────────────────────────── */}
      <div className="mt-4 flex items-center gap-2 sm:gap-3 px-1 pb-1">
        {/* Thumbnails — hidden on very small, shown sm+ */}
        <div className="hidden sm:flex gap-2 flex-1 overflow-visible">
          {featuredProjects.map((p, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className="relative flex-1 rounded-xl overflow-hidden transition-all duration-300 focus:outline-none"
              style={{
                aspectRatio: "16/9",
                minWidth: 0,
                opacity: i === current ? 1 : 0.4,
                transform: i === current ? "scale(1)" : "scale(0.95)",
                boxShadow: i === current ? "0 0 0 2px #10b981" : "none",
              }}
              aria-label={p.title}
            >
              <img
                {...responsive(p.image, [400, 640, 960])}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                alt={p.title}
                className="w-full h-full object-cover"
                draggable={false}
                loading="lazy"
                decoding="async"
                width={640}
                height={400}
              />
              {/* Dark overlay for inactive */}
              {i !== current && (
                <div className="absolute inset-0 bg-black/40" />
              )}
            </button>
          ))}
        </div>

        {/* Dot indicators — shown on mobile, hidden sm+ */}
        <div className="sm:hidden flex items-center justify-center gap-1.5 w-full py-1">
          {featuredProjects.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className="p-[9px] -m-[9px] flex items-center justify-center"
              aria-label={`Slide ${i + 1}`}
              aria-current={i === current ? "true" : undefined}
            >
              <span
                className="block rounded-full transition-all duration-300"
                style={{
                  width: i === current ? "24px" : "7px",
                  height: "7px",
                  background:
                    i === current
                      ? "linear-gradient(90deg, #10b981, #34d399)"
                      : "rgba(255,255,255,0.2)",
                }}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ProjectCard = ({ p }) => (
  <div className="flex flex-col h-full w-full rounded-2xl overflow-hidden border border-foreground/10 bg-foreground/[0.03] backdrop-blur-sm">
    <CardGlare className="h-full flex flex-col" roundedClass="rounded-2xl">
      <div className="w-full h-44 md:h-48 overflow-hidden flex-shrink-0">
        <img
          {...responsive(p.image, [400, 640, 960])}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          alt={p.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          decoding="async"
          width={640}
          height={400}
        />
      </div>
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        <h4 className="text-base sm:text-lg font-semibold text-foreground leading-snug">
          {p.title}
        </h4>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed flex-1">
          {p.description}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.tags.map((t, idx) => (
            <span
              key={idx}
              className="text-xs px-2.5 py-0.5 rounded-full bg-foreground/5 border border-foreground/10 text-foreground/75"
            >
              {t}
            </span>
          ))}
        </div>
        <div className="mt-4 space-y-2">
          <ElectricBorder
            color="#10b981"
            speed={1}
            chaos={0.12}
            style={{ borderRadius: 9999, display: "block" }}
          >
            <Link
              to={`/projects/${p.slug}`}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-(--km-accent)/80 hover:bg-(--km-accent) transition-colors px-3 py-2 text-sm font-semibold text-(--km-accent-fg)"
            >
              Detail Proyek
            </Link>
          </ElectricBorder>
          <div className="grid grid-cols-2 gap-2.5">
            {isHttpUrl(p.liveUrl) && (
              <ElectricBorder
                color="#10b981"
                speed={1}
                chaos={0.12}
                style={{ borderRadius: 10, display: "block" }}
              >
                <a
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-foreground/10 hover:bg-foreground/20 transition-colors px-3 py-2 text-sm text-foreground"
                  href={p.liveUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Kunjungi
                </a>
              </ElectricBorder>
            )}
            {isHttpUrl(p.repoUrl) && (
              <ElectricBorder
                color="#3b82f6"
                speed={1}
                chaos={0.12}
                style={{ borderRadius: 10, display: "block" }}
              >
                <a
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-foreground/10 hover:bg-foreground/10 transition-colors px-3 py-2 text-sm text-foreground"
                  href={p.repoUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <Github className="w-3.5 h-3.5" /> Kode
                </a>
              </ElectricBorder>
            )}
          </div>
        </div>
      </div>
    </CardGlare>
  </div>
);

// ─── Main Export ──────────────────────────────────────────────────────────────
const Projects = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await getCollection("projects", { max: 6 });
        setFeatured(data.slice(0, 6)); // take first 6 as featured
      } catch (error) {
        console.error("Error fetching projects", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  return (
    <section
      id="projects"
      className="w-full py-16 sm:py-20 text-foreground relative overflow-hidden scroll-mt-28"
      aria-label="Proyek"
    >
      {/* Header */}
      <div className="relative z-10">
        <div className="km-container text-center">
          <SectionHeader
            titlePrefix="Kontribusi yang"
            titleHighlight="Saya Berikan"
            highlightClassName="text-(--km-accent)"
            description="Beberapa proyek pilihan yang menunjukkan kualitas, performa, dan perhatian penuh pada detail."
          />
        </div>
      </div>

      {/* ── Featured Slider ────────────────────────────────────────────── */}
      <div className="km-container relative z-10 mb-12">
        {loading ? (
          <div className="w-full h-96 flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-foreground/20 border-t-(--km-accent) animate-spin" />
          </div>
        ) : (
          <FeaturedSlider featuredProjects={featured} />
        )}
      </div>
    </section>
  );
};

export default Projects;
