import { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import SectionHeader from "./SectionHeader";
import CardGlare from "./CardGlare";
import ElectricBorder from "./ElectricBorder";
import { ProjectCard } from "./Projects";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";

const ProjectsPage = () => {
  const [active, setActive] = useState("Semua");
  const [allProjects, setAllProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "projects"));
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setAllProjects(data);
      } catch (error) {
        console.error("Error fetching projects", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const projectCategories = useMemo(() => {
    const cats = new Set(allProjects.map(p => p.category));
    return ["Semua", ...Array.from(cats).filter(Boolean)];
  }, [allProjects]);

  const filtered = useMemo(() => {
    if (active === "Semua") return allProjects;
    return allProjects.filter((p) => p.category === active);
  }, [active, allProjects]);

  return (
    <>
      <Navbar />
      <main className="relative z-10 pt-24 sm:pt-28 md:pt-32 pb-16 sm:pb-20 text-foreground">
        <section className="w-full">
          <div className="km-container text-center mb-10 sm:mb-14">
            <SectionHeader
              titlePrefix="Koleksi"
              titleHighlight="Proyek"
              highlightClassName="text-emerald-400"
              description="Daftar lengkap proyek yang pernah saya kerjakan, dengan fokus pada pengalaman pengguna, performa, dan detail visual."
            />
          </div>

          <div className="km-container mb-6 sm:mb-8">
            <CardGlare roundedClass="rounded-2xl">
              <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.03] backdrop-blur-sm px-3.5 sm:px-5 py-3.5 sm:py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div className="text-xs sm:text-sm text-foreground/70 text-left">
                  <div className="font-medium text-foreground/90 mb-0.5">
                    Filter berdasarkan jenis proyek
                  </div>
                  <div>
                    Pilih kategori untuk fokus pada tipe solusi yang ingin Anda lihat.
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 justify-start md:justify-end">
                  {projectCategories.map((cat) => {
                    const isActive = active === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setActive(cat)}
                        className="text-xs sm:text-[13px] px-3.5 py-1.5 rounded-full border transition-all duration-200"
                        style={{
                          background: isActive
                            ? "linear-gradient(135deg,rgba(16,185,129,0.24),rgba(56,189,248,0.22))"
                            : "rgba(15,23,42,0.7)",
                          borderColor: isActive
                            ? "rgba(255,255,255,0.32)"
                            : "rgba(148,163,184,0.4)",
                          color: isActive ? "#fff" : "rgba(226,232,240,0.86)",
                        }}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardGlare>
          </div>

          <div className="km-container">
            {loading ? (
              <div className="w-full py-20 flex justify-center">
                <div className="w-8 h-8 rounded-full border-2 border-foreground/20 border-t-emerald-400 animate-spin" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="w-full py-20 flex justify-center text-foreground/50">Tidak ada proyek yang ditemukan.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.map((p, i) => (
                  <ProjectCard key={`${p.slug}-${i}`} p={p} />
                ))}
              </div>
            )}

            <div className="mt-10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-foreground/60">
              <div>
                Menampilkan{" "}
                <span className="text-foreground font-medium">
                  {filtered.length}
                </span>{" "}
                dari{" "}
                <span className="text-foreground font-medium">
                  {allProjects.length}
                </span>{" "}
                proyek.
              </div>
              <ElectricBorder
                color="#3b82f6"
                speed={1}
                chaos={0.12}
                style={{ borderRadius: 9999, display: "inline-block" }}
              >
                <Link
                  to="/"
                  state={{ scrollTo: "projects" }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-foreground/10 hover:bg-foreground/20 transition-colors text-xs sm:text-sm font-medium"
                >
                  Kembali ke bagian proyek di beranda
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

export default ProjectsPage;
