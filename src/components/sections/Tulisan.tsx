import { SafeImage } from "@/components/ui/SafeImage";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Topbar } from "@/components/ui/Topbar";
import { getPosts } from "@/lib/content";
import { readTimeId } from "@/lib/format";

export async function Tulisan() {
  const posts = (await getPosts()).slice(0, 3);
  if (!posts.length) return null;

  return (
    <section id="tulisan" className="bg-ink py-24 md:py-36">
      <div className="container-km">
        <Topbar index={9} label="Tulisan" meta="Catatan terbaru" />
        <SplitHeading
          parts={[{ text: "Tulisan" }, { text: "terbaru", kind: "serif" }]}
          className="mt-12 text-[clamp(3.5rem,10.8vw,156px)] md:mt-16"
        />
        <ul className="mt-12 grid gap-8 md:mt-20 md:grid-cols-3">
          {posts.map((p) => (
            <li key={p.id}>
              <Link href={`/blog/${p.slug}`} data-cursor="BUKA" className="group block">
                <div className="relative aspect-[424/260] overflow-hidden rounded-3xl bg-ink-2">
                  {p.image && (
                    <SafeImage
                      src={p.image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      loading="lazy"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  {p.tags?.[0] && (
                    <span className="label-mono absolute left-4 top-4 rounded-full bg-signal px-3 py-1.5 text-ink">{p.tags[0]}</span>
                  )}
                </div>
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
        <div className="mt-12">
          <Button href="/blog" variant="paper" large>Lihat semua tulisan</Button>
        </div>
      </div>
    </section>
  );
}
