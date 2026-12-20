import { Mail } from "lucide-react";
import CurvedLoop from "./CurvedLoop";
import ProfileCard from "./ProfileCard";
import TextType from "./TextType";
import ElectricBorder from "./ElectricBorder";
import { useSettings } from "../context/SettingsContext";

const Hero = () => {
  const { landing } = useSettings();
  const heroData = landing?.hero;
  return (
    <div
      id="home"
      className="relative flex min-h-screen w-full flex-col items-center justify-center text-foreground overflow-hidden scroll-mt-28 pt-24 sm:pt-28 md:pt-32"
    >
      {/* ── Background marquee ─────────────────────────────────────────── */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-25 select-none z-0 overflow-hidden">
        <div className="w-full max-w-5xl mx-auto px-4 md:px-6 scale-[1.3] md:scale-[1.8] transition-transform duration-700">
          <CurvedLoop
            marqueeText={heroData?.marqueeText || "Khoyum ✦ Masalik ✦ Software ✦ Engineer ✦"}
            speed={3}
            curveAmount={40}
            direction="left"
            interactive={false}
            className="text-foreground/60 md:text-foreground/70"
          />
        </div>
      </div>

      {/* ── Main content ───────────────────────────────────────────────── */}
      <div className="relative flex flex-col md:flex-row items-center justify-center gap-10 md:gap-16 z-10 w-full km-container">
        {/* Profile Card */}
        <div className="flex-shrink-0 w-[280px] sm:w-[320px] md:w-[360px] transition-all duration-300 flex items-center justify-center z-20">
          <ProfileCard
            name={heroData?.name || "Khoyum Masalik"}
            title={heroData?.title || "Software Engineer"}
            handle={heroData?.handle || "khoyum_28"}
            status="Online"
            contactText="Hubungi Saya"
            avatarUrl={heroData?.avatarUrl || "/km.png"}
            showUserInfo
            enableTilt={true}
            enableMobileTilt={true}
            onContactClick={() => console.log("Kontak diklik")}
            behindGlowColor="rgba(125, 190, 255, 0.67)"
            behindGlowEnabled
            innerGradient="linear-gradient(145deg, #60496e8c 0%, #71C4FF44 100%)"
          />
        </div>

        <h1 className="sr-only">
          {heroData?.name || "Khoyum Masalik"} — {heroData?.title || "Software Engineer"}
        </h1>

        {/* Text content */}
        <div className="text-center md:text-left w-full max-w-[90%] md:w-[550px] flex flex-col justify-center relative z-10">
          {/* ── Headline — cepat, sekali ketik, tidak loop ── */}
          <div className="min-h-[120px] sm:min-h-[160px] flex flex-col justify-center">
            <TextType
              text={heroData?.headline || "Saya seorang Software Engineer yang berfokus membangun aplikasi web modern, scalable, dan berkualitas tinggi."}
              typingSpeed={18} // ← jauh lebih cepat dari 40
              showCursor={false} // ← cursor disembunyikan supaya tidak ganggu
              loop={false} // ← ketik sekali saja
              initialDelay={200} // ← sedikit delay awal supaya tidak langsung pop
              className="text-xl md:text-4xl font-bold font-heading"
            // variableSpeed DIHAPUS — ini penyebab utama keterlambatan
            />
          </div>

          {/* ── Subtitle — loop 2 kalimat, cepat ── */}
          <div className="min-h-[40px] sm:min-h-[60px] mt-3 sm:mt-4">
            <TextType
              text={
                heroData?.subtitle
                  ? heroData.subtitle.split("\n")
                  : [
                    "Selamat datang di portofolio saya ✦",
                    "Gulir ke bawah untuk melihat proyek saya.",
                  ]
              }
              typingSpeed={22} // ← cukup cepat, masih terasa natural
              deletingSpeed={10} // ← hapus lebih cepat supaya tidak membosankan
              pauseDuration={1800} // ← jeda antar kalimat
              initialDelay={1400} // ← muncul setelah headline selesai ~sebagian
              showCursor
              cursorCharacter="_"
              loop
              className="text-sm md:text-xl font-mono text-muted-foreground"
            // variableSpeed DIHAPUS
            />
          </div>

          {/* ── CTA Button ── */}
          <ElectricBorder
            color="#3b82f6"
            speed={1}
            chaos={0.12}
            style={{
              borderRadius: 16,
              marginTop: "2rem",
              marginBottom: "2rem",
            }}
          >
            <button
              className="w-full px-6 py-3 bg-transparent text-foreground rounded-lg transition-colors cursor-pointer hover:bg-foreground/5"
              onClick={() => { window.location.href = `mailto:${heroData?.email || "abdulkuyummasalik@gmail.com"}`; }}
            >
              <Mail className="inline-block mr-2" />
              Hubungi Saya
            </button>
          </ElectricBorder>
        </div>
      </div>
    </div>
  );
};

export default Hero;
