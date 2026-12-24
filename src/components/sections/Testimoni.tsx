import { ParallaxLayer } from "@/components/motion/ParallaxLayer";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Topbar } from "@/components/ui/Topbar";
import { TestimonialSlider } from "@/components/TestimonialSlider";
import { getTestimonials } from "@/lib/content";

export async function Testimoni({ index = 8 }: { index?: number } = {}) {
  const rows = await getTestimonials();
  if (!rows.length) return null; // tanpa data, section disembunyikan
  const items = rows.map((t) => ({ name: t.name as string, role: t.role, quote: t.quote as string, avatar: t.avatar, highlight: t.highlight }));

  return (
    <section id="testimoni" data-m="layers" className="relative overflow-clip bg-paper py-24 text-ink md:py-36">
      <ParallaxLayer decor depth={-0.55} rotate={-8} lite className="font-serif-i absolute right-[6%] top-24 text-[clamp(12rem,30vw,460px)] leading-none text-signal/30">“</ParallaxLayer>
      <div className="container-km relative">
        <Topbar index={index} label="Testimoni" meta="Kata mereka" tone="light" />
        <ParallaxLayer depth={0.28} lite>
          <SplitHeading
            parts={[{ text: "Kata" }, { text: "mereka", kind: "italic" }]}
            className="mt-12 text-[clamp(3.5rem,10.8vw,156px)] md:mt-16"
          />
        </ParallaxLayer>
        <figure className="mt-12 max-w-5xl md:mt-20">
          <TestimonialSlider items={items} />
        </figure>
      </div>
    </section>
  );
}
