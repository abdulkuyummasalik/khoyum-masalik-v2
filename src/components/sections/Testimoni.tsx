import { SplitHeading } from "@/components/ui/SplitHeading";
import { Topbar } from "@/components/ui/Topbar";
import { TestimonialSlider } from "@/components/TestimonialSlider";
import { getTestimonials } from "@/lib/content";

export async function Testimoni({ index = 8 }: { index?: number } = {}) {
  const rows = await getTestimonials();
  if (!rows.length) return null; // tanpa data, section disembunyikan
  const items = rows.map((t) => ({ name: t.name as string, role: t.role, quote: t.quote as string, avatar: t.avatar, highlight: t.highlight }));

  return (
    <section id="testimoni" className="bg-paper py-24 text-ink md:py-36">
      <div className="container-km">
        <Topbar index={index} label="Testimoni" meta="Kata mereka" tone="light" />
        <SplitHeading
          parts={[{ text: "Kata" }, { text: "mereka", kind: "italic" }]}
          className="mt-12 text-[clamp(3.5rem,10.8vw,156px)] md:mt-16"
        />
        <figure className="mt-12 max-w-5xl md:mt-20">
          <TestimonialSlider items={items} />
        </figure>
      </div>
    </section>
  );
}
