import ElectricBorder from "./ElectricBorder";
import SectionHeader from "./SectionHeader";
import CardGlare from "./CardGlare";
import { useEffect, useRef, useState } from "react";
import { ExternalLink, Download, FileText } from "lucide-react";
import { useSettings } from "../context/SettingsContext";

// ── Component ─────────────────────────────────────────────────────────────────
const Resume = () => {
  const [loaded, setLoaded] = useState(false);
  // iframe Google Drive (berat, third-party) hanya dimuat saat section mendekati viewport
  const [shouldLoad, setShouldLoad] = useState(false);
  const sectionRef = useRef(null);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const { landing } = useSettings();
  const resumeData = landing?.resume;

  const FILE_ID = resumeData?.googleDriveId || "1CGPTaiaD5y3ZHa7e4zaVy7-3jkgxHIXp";
  const PREVIEW_URL = `https://drive.google.com/file/d/${FILE_ID}/preview`;
  const DOWNLOAD_URL = `https://drive.google.com/uc?export=download&id=${FILE_ID}`;
  const OPEN_URL = `https://drive.google.com/file/d/${FILE_ID}/view`;

  return (
    <section
      ref={sectionRef}
      id="resume"
      className="w-full py-20 text-foreground relative overflow-hidden scroll-mt-28"
      aria-label="Resume"
    >
      <div className="km-container text-center">
        <SectionHeader
          titlePrefix="CV /"
          titleHighlight="Resume"
          description="Ringkasan singkat pengalaman, keterampilan, dan proyek dalam satu dokumen."
        />
      </div>

      <div className="km-container mt-10">
        <CardGlare
          className="w-full rounded-2xl overflow-hidden border border-foreground/10 bg-card/40 backdrop-blur-sm"
          roundedClass="rounded-2xl"
        >
          {/* ── Top bar ─────────────────────────────────────────────────── */}
          <div className="px-4 sm:px-5 py-3 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 border-b border-foreground/8 bg-background/60">
            {/* Label kiri */}
            <div className="flex items-center gap-2.5 max-w-full">
              <div className="w-8 h-8 rounded-lg bg-(--km-accent)/10 flex-shrink-0 flex items-center justify-center">
                <FileText className="w-4 h-4 text-(--km-accent)" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground leading-none truncate">
                  CV-Software-Engineer.pdf
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Google Drive · PDF
                </p>
              </div>
            </div>

            {/* Tombol kanan */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <ElectricBorder
                color="#10b981"
                speed={1}
                chaos={0.09}
                style={{ borderRadius: 10, flex: "1 1 auto" }}
              >
                <a
                  href={OPEN_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center justify-center w-full gap-1.5 px-3.5 py-2 rounded-[10px] bg-(--km-accent)/10 hover:bg-(--km-accent)/20 text-(--km-accent) text-xs font-medium transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                  Buka
                </a>
              </ElectricBorder>

              <ElectricBorder
                color="#3b82f6"
                speed={1}
                chaos={0.09}
                style={{ borderRadius: 10, flex: "1 1 auto" }}
              >
                <a
                  href={DOWNLOAD_URL}
                  download
                  className="flex items-center justify-center w-full gap-1.5 px-3.5 py-2 rounded-[10px] bg-(--km-accent)/10 hover:bg-(--km-accent)/20 text-(--km-accent) text-xs font-medium transition-colors"
                >
                  <Download className="w-3.5 h-3.5 flex-shrink-0" />
                  Unduh
                </a>
              </ElectricBorder>
            </div>
          </div>

          {/* ── PDF Viewer ──────────────────────────────────────────────── */}
          <div
            className="relative w-full"
            style={{ height: "min(78vh, 680px)" }}
          >
            {/* Loading spinner */}
            {!loaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/60 z-10">
                <div className="relative w-10 h-10">
                  <div className="absolute inset-0 rounded-full border-2 border-(--km-accent)/20" />
                  <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-(--km-accent) animate-spin" />
                </div>
                <p className="text-xs text-muted-foreground tracking-wide">
                  Memuat dokumen…
                </p>
              </div>
            )}

            {shouldLoad && (
            <iframe
              src={PREVIEW_URL}
              loading="lazy"
              referrerPolicy="no-referrer"
              title="Pratinjau CV / Resume"
              className="w-full h-full border-0 rounded-b-2xl"
              onLoad={() => setLoaded(true)}
              allow="autoplay"
              style={{ background: "transparent" }}
            />
            )}
          </div>
        </CardGlare>
      </div>
    </section>
  );
};

export default Resume;
