import Navbar from "./Navbar";
import Footer from "./Footer";
import SectionHeader from "./SectionHeader";
import CardGlare from "./CardGlare";
import ElectricBorder from "./ElectricBorder";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getCollection } from "../lib/data";

import { responsive } from "../lib/image";
const GalleryPage = () => {
  const [visible, setVisible] = useState(false);
  const [galleryProjects, setGalleryProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setVisible(true);
    const fetchGallery = async () => {
      try {
        const data = await getCollection("gallery");
        setGalleryProjects(data);
      } catch (error) {
        console.error("Error fetching gallery", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none relative z-10 pt-24 sm:pt-28 md:pt-32 pb-16 sm:pb-20 text-foreground">
        <section className="w-full">
          <div className="km-container text-center mb-10 sm:mb-14">
            <SectionHeader
              titlePrefix="Eksplorasi"
              titleHighlight="visual"
              highlightClassName="text-(--km-accent)"
              description="Kumpulan penuh cuplikan antarmuka, eksperimen desain, dan shot visual yang mewakili gaya desain saya."
            />
          </div>

          <div
            className="km-container"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0px)" : "translateY(18px)",
              transition: "opacity 0.5s ease, transform 0.5s ease",
            }}
          >
            {loading ? (
              <div className="w-full py-20 flex justify-center">
                <div className="w-8 h-8 rounded-full border-2 border-foreground/20 border-t-(--km-accent) animate-spin" />
              </div>
            ) : galleryProjects.length === 0 ? (
              <div className="w-full py-20 flex justify-center text-foreground/50">Belum ada galeri.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {galleryProjects.map((img) => (
                  <Link key={img.slug} to={`/gallery/${img.slug}`}>
                    <CardGlare roundedClass="rounded-2xl">
                      <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.03] overflow-hidden flex flex-col h-full">
                        <div className="aspect-[4/3] bg-slate-900 overflow-hidden">
                          <img
                            {...responsive(img.src, [400, 640, 960])}
                            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                            alt={img.alt}
                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                            loading="lazy"
                            decoding="async"
                            width={640}
                            height={480}
                          />
                        </div>
                        <div className="p-4 sm:p-5 flex flex-col gap-3 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="text-sm sm:text-base font-semibold">
                              {img.alt}
                            </h2>
                            <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-foreground/5 border border-foreground/15 text-foreground/70">
                              Visual
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {img.tags.map((tag) => (
                              <span
                                key={tag}
                                className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-foreground/5 border border-foreground/10 text-foreground/80"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardGlare>
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-10 flex items-center justify-center">
              <ElectricBorder
                color="#3b82f6"
                speed={1}
                chaos={0.12}
                style={{ borderRadius: 9999, display: "inline-block" }}
              >
                <Link
                  to="/"
                  state={{ scrollTo: "gallery" }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-foreground/10 hover:bg-foreground/20 transition-colors text-xs sm:text-sm font-medium"
                >
                  Kembali ke bagian galeri di beranda
                </Link>
              </ElectricBorder>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default GalleryPage;
