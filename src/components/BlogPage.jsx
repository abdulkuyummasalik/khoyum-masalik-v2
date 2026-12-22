import Navbar from "./Navbar";
import Footer from "./Footer";
import SectionHeader from "./SectionHeader";
import CardGlare from "./CardGlare";
import ElectricBorder from "./ElectricBorder";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getCollection } from "../lib/data";

import { responsive } from "../lib/image";
const BlogPage = () => {
  const [visible, setVisible] = useState(false);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setVisible(true);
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

  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none relative z-10 pt-24 sm:pt-28 md:pt-32 pb-16 sm:pb-20 text-foreground">
        <section className="w-full">
          <div className="km-container text-center mb-10 sm:mb-14">
            <SectionHeader
              titlePrefix="Tulisan seputar"
              titleHighlight="desain & pengembangan"
              highlightClassName="text-(--km-accent)"
              description="Kumpulan artikel pendek yang merangkum insight tentang UI, UX, performa web, dan workflow pengembangan."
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
            ) : posts.length === 0 ? (
              <div className="w-full py-20 flex justify-center text-foreground/50">Belum ada blog.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
                {posts.map((p) => (
                  <Link key={p.id} to={`/blog/${p.slug}`}>
                    <CardGlare roundedClass="rounded-2xl">
                      <article className="rounded-2xl border border-foreground/10 bg-foreground/[0.03] overflow-hidden flex flex-col h-full">
                        <div className="w-full h-44 sm:h-52 md:h-56 overflow-hidden">
                          <img
                            {...responsive(p.image, [400, 640, 960])}
                            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                            alt={p.title}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                            decoding="async"
                            width={640}
                            height={360}
                          />
                        </div>
                        <div className="p-4 sm:p-5 flex flex-col gap-3 flex-1">
                          <div className="flex items-center justify-between text-[11px] sm:text-xs text-foreground/60">
                            <span className="px-2 py-0.5 rounded-full bg-foreground/5 border border-foreground/10 text-foreground/75">
                              {p.tags?.[0] || "Artikel"}
                            </span>
                            <span>{p.readTime}</span>
                          </div>
                          <h2 className="text-base sm:text-lg font-semibold leading-snug">
                            {p.title}
                          </h2>
                          <p className="text-xs sm:text-sm text-foreground/65 leading-relaxed flex-1">
                            {p.excerpt}
                          </p>
                          <div className="flex items-center justify-between text-[11px] sm:text-xs text-foreground/55">
                            <span>{p.date}</span>
                            <span className="flex flex-wrap gap-1">
                              {p.tags?.slice(0, 2).map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-0.5 rounded-full bg-foreground/5 border border-foreground/10"
                                >
                                  {tag}
                                </span>
                              ))}
                            </span>
                          </div>
                        </div>
                      </article>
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
                  state={{ scrollTo: "blog" }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-foreground/10 hover:bg-foreground/20 transition-colors text-xs sm:text-sm font-medium"
                >
                  Kembali ke bagian blog di beranda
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

export default BlogPage;
