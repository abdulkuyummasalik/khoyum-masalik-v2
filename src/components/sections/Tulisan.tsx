import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { ParallaxLayer } from "@/components/motion/ParallaxLayer";
import { SafeImage } from "@/components/ui/SafeImage";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Topbar } from "@/components/ui/Topbar";
import { getPosts, getSections } from "@/lib/content";
import { listPageEnabled } from "@/lib/sections";
import { readTimeId } from "@/lib/format";

export async function Tulisan({ index = 9 }: { index?: number } = {}) {
  const [all, sections] = await Promise.all([getPosts(), getSections()]);
  const posts = all.slice(0, 3);
  const listPage = listPageEnabled(sections, "blog");
  if (!posts.length) return null;

  return (
    <section id="tulisan" data-m="layers" className="relative overflow-clip bg-ink py-24 md:py-36">
      <ParallaxLayer decor depth={-0.5} rotate={28} lite className="absolute -right-24 top-28 h-[320px] w-[320px] rounded-full border border-signal/25" />
      <div className="container-km relative">
        <Topbar index={index} label="Tulisan" meta="Catatan terbaru" />
        <ParallaxLayer depth={0.28} lite>
          <SplitHeading
            parts={[{ text: "Tulisan" }, { text: "terbaru", kind: "serif" }]}
            className="mt-12 text-[clamp(3.5rem,10.8vw,156px)] md:mt-16"
          />
        </ParallaxLayer>
        <ul data-m="reveal" className="mt-12 grid gap-8 md:mt-20 md:grid-cols-3">
          {posts.map((p) => (
            <li key={p.id} data-m-item>
              <Link href={`/blog/${p.slug}`} data-pt-title={p.title} data-cursor="BUKA" className="group block">
                <ParallaxImage
                  vt="card"
                  className="aspect-[424/260] rounded-3xl bg-ink-2"
                  overlay={p.tags?.[0] ? <span className="label-mono absolute left-4 top-4 rounded-full bg-signal px-3 py-1.5 text-ink">{p.tags[0]}</span> : undefined}
                >
                  {p.image && (
                    <SafeImage
                      src={p.image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      loading="lazy"
                      className="object-cover transition-transform duration-[350ms] group-hover:scale-105"
                    />
                  )}
                </ParallaxImage>
                <p className="label-mono mt-5 text-mute">
                  {[p.date, readTimeId(p.readTime)].filter(Boolean).join(" · ")}
                </p>
                <h3 className="font-display mt-3 text-[clamp(1.75rem,2.6vw,38px)] leading-[1.02] transition-colors group-hover:text-signal">
                  {p.title}
                </h3>
              </Link>
            </li>
          ))}
        </ul>
        {listPage && (
          <div className="mt-12">
            <Button href="/blog" variant="paper" large data-magnetic>Lihat semua tulisan</Button>
          </div>
        )}
      </div>
    </section>
  );
}
