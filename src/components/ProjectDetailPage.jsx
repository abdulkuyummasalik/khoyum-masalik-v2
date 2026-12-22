import { useMemo, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CardGlare from "./CardGlare";
import ElectricBorder from "./ElectricBorder";
import SectionHeader from "./SectionHeader";
import { ProjectCard } from "./Projects";
import { getCollection, getBySlug } from "../lib/data";

import { responsive } from "../lib/image";
import Seo from "./Seo";
import { isHttpUrl } from "../lib/url";
const ProjectDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [pool, setPool] = useState([]);
  const [loading, setLoading] = useState(true);

  // Ambil item via query slug (limit 1) + sedikit item lain untuk "proyek lainnya"
  useEffect(() => {
    let cancelled = false;
    Promise.all([getBySlug("projects", slug), getCollection("projects", { max: 4 })])
      .then(([one, more]) => {
        if (cancelled) return;
        setItem(one);
        setPool(more);
      })
      .catch((error) => console.error("Error fetching projects", error))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const { current, others } = useMemo(() => {
    const proj = item || pool[0];
    if (!proj) return { current: null, others: [] };
    const rest = pool.filter((p) => p.slug !== proj.slug).slice(0, 3);
    return { current: proj, others: rest };
  }, [item, pool]);

  return (
    <>
      <Seo pageKey="projects" itemData={current} />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none relative z-10 pt-24 sm:pt-28 md:pt-32 pb-16 sm:pb-20 text-foreground">
        <section className="w-full">
          <div className="km-container mb-6 sm:mb-8">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-xs sm:text-sm text-foreground/60 hover:text-foreground/90 px-0.5 py-1 rounded-full"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </button>
          </div>

          <div className="km-container mb-10 sm:mb-14">
            <SectionHeader
              titlePrefix="Detail"
              titleHighlight="Proyek"
              highlightClassName="text-(--km-accent)"
              description="Ringkasan menyeluruh tentang konteks, tujuan, dan teknologi yang digunakan dalam proyek ini."
            />
          </div>

          {loading ? (
            <div className="w-full py-20 flex justify-center">
              <div className="w-8 h-8 rounded-full border-2 border-foreground/20 border-t-(--km-accent) animate-spin" />
            </div>
          ) : !current ? (
            <div className="w-full py-20 flex justify-center text-foreground/50">Proyek tidak ditemukan.</div>
          ) : (
            <>
              <div className="km-container mb-10">
            <CardGlare roundedClass="rounded-2xl">
              <div className="rounded-2xl border border-foreground/10 overflow-hidden bg-foreground/[0.03] backdrop-blur-sm">
                <div className="relative w-full" style={{ aspectRatio: "16/8" }}>
                  <img
                    {...responsive(current.image, [640, 960, 1280, 1600])}
                    sizes="100vw"
                    alt={current.title}
                    className="w-full h-full object-cover"
                    width={1280}
                    height={640}
                    fetchPriority="high"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-transparent" />

                  <div className="absolute left-4 right-4 sm:left-6 sm:right-6 bottom-5 sm:bottom-7">
                    <div className="flex flex-col gap-3 sm:gap-4 max-w-3xl">
                      <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs text-white/70">
                        <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/20">
                          Case Study
                        </span>
                        {current.category && (
                          <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10">
                            {current.category}
                          </span>
                        )}
                      </div>
                      <h1 className="font-heading text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold leading-tight">
                        {current.title}
                      </h1>
                      <p className="text-sm sm:text-base text-white/70 max-w-2xl">
                        {current.description}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {current.tags?.map((tag) => (
                          <span
                            key={tag}
                            className="text-[11px] sm:text-xs px-2.5 py-1 rounded-full bg-black/50 border border-white/15 text-white/85 backdrop-blur-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row gap-2 sm:gap-3">
                      {isHttpUrl(current.liveUrl) && (
                        <ElectricBorder
                          color="#10b981"
                          speed={1}
                          chaos={0.1}
                          style={{ borderRadius: 9999, display: "inline-block" }}
                        >
                          <a
                            href={current.liveUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-6 py-2.5 rounded-full bg-(--km-accent)/90 hover:bg-(--km-accent) transition-colors text-xs sm:text-sm font-semibold text-(--km-accent-fg)"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Lihat Live</span>
                          </a>
                        </ElectricBorder>
                      )}
                      {isHttpUrl(current.repoUrl) && (
                        <ElectricBorder
                          color="#3b82f6"
                          speed={1}
                          chaos={0.1}
                          style={{ borderRadius: 9999, display: "inline-block" }}
                        >
                          <a
                            href={current.repoUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-6 py-2.5 rounded-full bg-white/10 border border-white/20 hover:bg-white/20 transition-colors text-xs sm:text-sm text-white"
                          >
                            <Github className="w-3.5 h-3.5" />
                            <span>Lihat Kode</span>
                          </a>
                        </ElectricBorder>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-5 sm:px-8 md:px-10 py-6 sm:py-8 md:py-10 grid gap-6 md:gap-8 lg:gap-10 grid-cols-1 lg:grid-cols-3">
                  <div className="space-y-3">
                    <h2 className="text-sm font-semibold text-foreground/80 tracking-wide uppercase">
                      Gambaran umum
                    </h2>
                    {current.overview && current.overview.length > 0 ? (
                      current.overview.map((p, i) => (
                        <p key={i} className="text-sm sm:text-base text-foreground/70 leading-relaxed">
                          {p}
                        </p>
                      ))
                    ) : (
                      <>
                        <p className="text-sm sm:text-base text-foreground/70 leading-relaxed">
                          Proyek ini dirancang sebagai studi kasus untuk menampilkan
                          bagaimana sebuah antarmuka modern dapat membantu pengguna
                          berinteraksi dengan data secara nyaman, terstruktur, dan
                          efisien di berbagai ukuran layar.
                        </p>
                        <p className="text-sm sm:text-base text-foreground/65 leading-relaxed">
                          Fokus utama berada pada pengalaman pengguna, kecepatan
                          render, serta konsistensi visual antara bagian publik dan
                          dashboard internal.
                        </p>
                      </>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h2 className="text-sm font-semibold text-foreground/80 tracking-wide uppercase">
                      Teknologi
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {current.tags?.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs px-3 py-1 rounded-full bg-foreground/5 border border-foreground/10 text-foreground/85"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <p className="text-sm sm:text-base text-foreground/65 leading-relaxed">
                      {current.techDesc || "Setiap teknologi dipilih agar mudah dirawat, mendukung pengembangan jangka panjang, dan nyaman untuk kolaborasi dengan developer lain."}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h2 className="text-sm font-semibold text-foreground/80 tracking-wide uppercase">
                      Peran dan fokus
                    </h2>
                    <ul className="space-y-1.5 text-sm sm:text-base text-foreground/70 leading-relaxed">
                      {current.roles && current.roles.length > 0 ? (
                        current.roles.map((r, i) => <li key={i}>{r}</li>)
                      ) : (
                        <>
                          <li>Perancangan struktur layout dan komponen UI.</li>
                          <li>Implementasi state dan alur interaksi utama.</li>
                          <li>Optimasi performa untuk halaman dengan konten dinamis.</li>
                          <li>Penyesuaian tampilan responsif di berbagai perangkat.</li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            </CardGlare>
          </div>

          {current.gallery && current.gallery.length > 0 && (
            <div className="km-container mb-12 sm:mb-16">
              <SectionHeader
                titlePrefix="Galeri"
                titleHighlight="Proyek"
                highlightClassName="text-fuchsia-400"
                description="Kumpulan tangkapan layar dan dokumentasi tambahan untuk proyek ini."
              />
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {current.gallery.map((url, i) => (
                  <CardGlare key={i} roundedClass="rounded-xl">
                    <div className="w-full h-full rounded-xl overflow-hidden border border-foreground/10 bg-foreground/[0.02]">
                      <img
                        {...responsive(url, [480, 800])}
                        sizes="(min-width: 640px) 33vw, 100vw"
                        alt={`${current.title} screenshot ${i+1}`}
                        className="w-full h-48 sm:h-56 object-cover hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        decoding="async"
                        width={800}
                        height={448}
                      />
                    </div>
                  </CardGlare>
                ))}
              </div>
            </div>
          )}

          <div className="km-container">
            <SectionHeader
              titlePrefix="Proyek"
              titleHighlight="lainnya"
              highlightClassName="text-(--km-accent)"
              description="Beberapa proyek lain yang memiliki pendekatan serupa dalam hal desain dan pengalaman pengguna."
            />
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {others.map((p) => (
                  <ProjectCard key={p.slug} p={p} />
                ))}
              </div>
            </div>
          </>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
};

export default ProjectDetailPage;
