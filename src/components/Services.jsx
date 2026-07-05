import { useRef } from "react";
import {
  Code2,
  Layout,
  Rocket,
  Database,
  Shield,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import ElectricBorder from "./ElectricBorder";
import CardGlare from "./CardGlare";
import SectionHeader from "./SectionHeader";

import { collection, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useState, useEffect } from "react";
import * as LucideIcons from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────
const STICKY_TOP_BASE = 88; // px below viewport top where first card pins
const STICKY_OFFSET = 14; // px extra offset per card (stack peek)
const CARD_GAP = 20; // px gap between cards in flow

// ─── Animated Card ────────────────────────────────────────────────────────────
const ServiceCard = ({ s, index }) => {
  const cardRef = useRef(null);
  return (
    <div
      ref={cardRef}
      className="relative w-full rounded-[28px] overflow-hidden border border-white/[0.08]"
      style={{
        position: "sticky",
        top: `${STICKY_TOP_BASE + index * STICKY_OFFSET}px`,
        zIndex: 10 + index,
        marginBottom: `${CARD_GAP}px`,
        background: s.bg,
        boxShadow: `
          0 4px 6px rgba(0,0,0,0.3),
          0 20px 60px rgba(0,0,0,0.55),
          0 0 0 1px rgba(255,255,255,0.05),
          inset 0 1px 0 rgba(255,255,255,0.06)
        `,
      }}
    >
      {/* ── Accent glow corner ── */}
      <div
        className="absolute top-0 right-0 w-80 h-80 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 100% 0%, ${s.accent}, transparent 60%)`,
        }}
      />

      {/* ── Subtle bottom glow ── */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
        style={{
          background: `linear-gradient(to top, ${s.accent.replace(/[\d.]+\)$/, "0.08)")}, transparent)`,
        }}
      />

      {/* ── Ghost number ── */}
      <div
        className="absolute bottom-0 right-0 leading-none pointer-events-none select-none font-black"
        style={{
          fontSize: "clamp(90px, 14vw, 200px)",
          color: "transparent",
          WebkitTextStroke: `1.5px rgba(255,255,255,0.055)`,
          lineHeight: 0.9,
          paddingRight: "32px",
          paddingBottom: "16px",
          letterSpacing: "-0.05em",
        }}
      >
        {s.number}
      </div>

      <CardGlare roundedClass="rounded-2xl">
        <div className="relative z-10 p-8 sm:p-10 md:p-12 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm">
          {/* Top row: icon box + counter */}
          <div className="flex items-start justify-between mb-7">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center border border-white/10 flex-shrink-0"
              style={{
                background: `linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))`,
                boxShadow: `0 0 20px ${s.accent}`,
              }}
            >
              {(() => {
                const IconComp = LucideIcons[s.icon] || LucideIcons.HelpCircle;
                return <IconComp className="w-5 h-5" style={{ color: s.glow || "currentColor" }} />;
              })()}
            </div>
            <span
              className="text-xs font-mono mt-1.5 px-2.5 py-1 rounded-full border border-white/10"
              style={{
                color: "rgba(255,255,255,0.3)",
                background: "rgba(255,255,255,0.03)",
                letterSpacing: "0.12em",
              }}
            >
              {s.number} / 04
            </span>
          </div>

          {/* Title */}
          <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight mb-4">
            {s.title}
          </h3>

          {/* Chips */}
          <div className="flex flex-wrap gap-2 mb-7">
            {s.chips.map((c, ci) => (
              <span
                key={ci}
                className="text-xs px-3 py-1 rounded-full border border-white/10 font-medium"
                style={{
                  background: s.chipColor,
                  color: "rgba(255,255,255,0.7)",
                }}
              >
                {c}
              </span>
            ))}
          </div>

          {/* Divider */}
          <div
            className="w-full h-px mb-7"
            style={{
              background: `linear-gradient(90deg, ${s.accent}, rgba(255,255,255,0.04) 60%, transparent)`,
            }}
          />

          {/* Description + CTA */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-7">
            <p className="text-sm sm:text-base text-white/80 leading-[1.85] flex-1 max-w-2xl">
              {s.desc}
            </p>
            <div className="flex-shrink-0">
              <ElectricBorder
                color={s.glow}
                speed={1}
                chaos={0.1}
                style={{ borderRadius: 14, display: "inline-block" }}
              >
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[14px] text-sm font-semibold text-white transition-all duration-200 whitespace-nowrap group"
                  style={{ background: "rgba(255,255,255,0.07)" }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(255,255,255,0.15)";
                    e.currentTarget.style.transform = "translateY(-1px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(255,255,255,0.07)";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  Kolaborasi
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </a>
              </ElectricBorder>
            </div>
          </div>
        </div>
      </CardGlare>
    </div>
  );
};

// ─── Section ──────────────────────────────────────────────────────────────────
const Services = () => {
  const [services, setServices] = useState([]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "services"));
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Sort by number
        data.sort((a, b) => a.number.localeCompare(b.number));
        setServices(data);
      } catch (error) {
        console.error("Error fetching services", error);
      }
    };
    fetchServices();
  }, []);

  return (
    <section
      id="services"
      className="relative w-full pt-20 pb-40 overflow-visible scroll-mt-28 text-foreground"
      aria-label="Layanan"
    >
      {/* Header */}
      <div className="relative z-10 km-container text-center">
        <SectionHeader
          titlePrefix="Apa yang bisa"
          titleHighlight="saya bantu"
          description="Mulai dari perancangan antarmuka, implementasi aplikasi, optimasi kinerja, hingga perawatan berkelanjutan."
        />
      </div>

      {/* ── Sticky stack ── */}
      <div className="km-container relative z-10">
        {services.length === 0 ? (
          <div className="w-full py-20 flex justify-center">
             <div className="w-8 h-8 rounded-full border-2 border-foreground/20 border-t-emerald-400 animate-spin" />
          </div>
        ) : (
          services.map((s, i) => (
            <ServiceCard key={s.id || i} s={s} index={i} />
          ))
        )}
      </div>
    </section>
  );
};

export default Services;
