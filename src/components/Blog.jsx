import { useRef, useState, useEffect, useCallback } from "react";
import CardGlare from "./CardGlare";
import ElectricBorder from "./ElectricBorder";
import { ArrowLeft, ArrowRight } from "lucide-react";
import SectionHeader from "./SectionHeader";
import { Link } from "react-router-dom";
import { getCollection } from "../lib/data";

import { responsive } from "../lib/image";
const CARD_GAP = 24; // px, matches gap-6
const AUTO_PLAY_INTERVAL = 3500; // ms

const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await getCollection("blog");
        setPosts(data);
      } catch (error) {
        console.error("Error fetching blogs", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const filtered = posts;

  const trackRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const autoPlayRef = useRef(null);
  const isPausedRef = useRef(false);

  // Get card width dynamically
  const getCardWidth = useCallback(() => {
    const el = trackRef.current;
    if (!el) return 300;
    // Find first card element
    const firstCard = el.querySelector("[data-card]");
    if (!firstCard) return 300;
    return firstCard.offsetWidth;
  }, []);

  // Scroll to a specific index
  const scrollToIndex = useCallback(
    (index) => {
      const el = trackRef.current;
      if (!el) return;
      const total = filtered.length;
      const clamped = Math.max(0, Math.min(index, total - 1));
      const cardWidth = getCardWidth();
      el.scrollTo({
        left: clamped * (cardWidth + CARD_GAP),
        behavior: "smooth",
      });
      setCurrentIndex(clamped);
    },
    [filtered.length, getCardWidth],
  );

  // Auto-play
  const startAutoPlay = useCallback(() => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    autoPlayRef.current = setInterval(() => {
      if (isPausedRef.current) return;
      setCurrentIndex((prev) => {
        const next = (prev + 1) % filtered.length;
        const el = trackRef.current;
        if (el) {
          const cardWidth = getCardWidth();
          el.scrollTo({
            left: next * (cardWidth + CARD_GAP),
            behavior: "smooth",
          });
        }
        return next;
      });
    }, AUTO_PLAY_INTERVAL);
  }, [filtered.length, getCardWidth]);

  useEffect(() => {
    startAutoPlay();
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [startAutoPlay]);

  const handlePrev = () => {
    const prev = (currentIndex - 1 + filtered.length) % filtered.length;
    scrollToIndex(prev);
    // Restart autoplay timer
    startAutoPlay();
  };

  const handleNext = () => {
    const next = (currentIndex + 1) % filtered.length;
    scrollToIndex(next);
    startAutoPlay();
  };

  const handleDotClick = (i) => {
    scrollToIndex(i);
    startAutoPlay();
  };

  // Sync currentIndex when user manually scrolls
  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const cardWidth = getCardWidth();
    const idx = Math.round(el.scrollLeft / (cardWidth + CARD_GAP));
    setCurrentIndex(idx);
  };

  return (
    <section
      id="blog"
      className="w-full py-16 sm:py-20 text-foreground relative overflow-hidden scroll-mt-28"
      aria-label="Blog"
      onMouseEnter={() => {
        isPausedRef.current = true;
      }}
      onMouseLeave={() => {
        isPausedRef.current = false;
      }}
    >

      {/* Header */}
      <div className="km-container text-center relative z-10">
        <SectionHeader
          titlePrefix="Catatan seputar"
          titleHighlight="desain & pengembangan"
          highlightClassName="text-(--km-accent)"
          description="Kumpulan tulisan singkat seputar UI, UX, performa web, dan cara membangun produk digital yang lebih baik."
        />
      </div>

      {/* Card Container */}
      <div className="km-container relative z-10">
        <div className="relative rounded-[24px] sm:rounded-[28px] border border-foreground/10 p-4 sm:p-6 lg:p-8 overflow-hidden bg-gradient-to-b from-white/5 to-white/[0.04]">
          {/* Grid overlay */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1px, transparent 1px, transparent 24px), repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1px, transparent 1px, transparent 24px)",
              maskImage:
                "radial-gradient(600px 300px at 50% 0%, black, transparent 70%)",
            }}
          />

          {loading ? (
            <div className="w-full py-20 flex justify-center relative z-10">
               <div className="w-8 h-8 rounded-full border-2 border-foreground/20 border-t-(--km-accent) animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="w-full py-20 flex justify-center text-foreground/50 relative z-10">Belum ada blog.</div>
          ) : (
            <>
              {/* Scrollable Track */}
              <div
                ref={trackRef}
                onScroll={handleScroll}
            className="snap-x snap-mandatory overflow-x-auto pb-4 scrollbar-none"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <div className="flex gap-6" style={{ width: "max-content" }}>
              {filtered.map((p) => (
                <Link key={p.id} to={`/blog/${p.slug}`}>
                  <CardGlare roundedClass="rounded-2xl">
                    <div
                      data-card
                      className="w-[260px] xs:w-[280px] sm:w-[320px] md:w-[360px] rounded-2xl overflow-hidden"
                    >
                      <div className="w-full h-44 sm:h-48 md:h-56 overflow-hidden p-3">
                        <img
                          {...responsive(p.image, [400, 640, 960])}
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          alt={p.title}
                          loading="lazy"
                          className="w-full h-full object-cover rounded-2xl transition-transform duration-500 hover:scale-105"
                          decoding="async"
                          width={640}
                          height={360}
                        />
                      </div>
                      <div className="px-4 pb-5">
                        <div className="flex items-center justify-between text-xs text-foreground/50 mb-2">
                          <span className="px-2 py-0.5 rounded-full bg-foreground/5 border border-foreground/10 text-foreground/70">
                            {p.tags?.[0] || "Article"}
                          </span>
                          <span>{p.readTime}</span>
                        </div>
                        <h3 className="text-base sm:text-lg font-semibold text-foreground leading-snug mb-1">
                          {p.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-foreground/50 line-clamp-2">
                          {p.excerpt}
                        </p>
                        <div className="mt-3 flex items-center gap-1 text-xs text-(--km-accent)/80">
                          <span>{p.date}</span>
                        </div>
                      </div>
                    </div>
                  </CardGlare>
                </Link>
              ))}
            </div>
          </div>

          {/* Controls Row */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 relative z-10">
            {/* Arrow Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrev}
                className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-b from-white/10 to-white/5 border border-foreground/10 hover:bg-foreground/15 transition-colors"
                aria-label="Scroll left"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-b from-white/10 to-white/5 border border-foreground/10 hover:bg-foreground/15 transition-colors"
                aria-label="Scroll right"
              >
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Dot Indicators */}
              <div className="flex items-center gap-1.5 ml-2">
                {filtered.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => handleDotClick(i)}
                    className="p-[9px] -m-[9px] flex items-center justify-center"
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={currentIndex === i ? "true" : undefined}
                  >
                    <span
                      className="block transition-all duration-300 rounded-full"
                      style={{
                        width: currentIndex === i ? "20px" : "6px",
                        height: "6px",
                        background:
                          currentIndex === i
                            ? "linear-gradient(90deg, #c6f135, #8fb81f)"
                            : "rgba(255,255,255,0.2)",
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* See All Button */}
            <ElectricBorder
              color="#3b82f6"
              speed={1}
              chaos={0.12}
              style={{ borderRadius: 9999, display: "inline-block" }}
            >
              <Link
                to="/blog"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-foreground/10 hover:bg-foreground/20 transition-colors text-sm font-medium whitespace-nowrap"
              >
                Lihat semua tulisan
                <ArrowRight className="w-4 h-4" />
              </Link>
              </ElectricBorder>
            </div>
          </>
          )}
        </div>
      </div>
    </section>
  );
};

export default Blog;
