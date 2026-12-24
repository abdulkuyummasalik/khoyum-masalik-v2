import { Suspense } from "react";
import { Galeri } from "@/components/sections/Galeri";
import { Kontak } from "@/components/sections/Kontak";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/ui/JsonLd";
import { Keahlian } from "@/components/sections/Keahlian";
import { Karya } from "@/components/sections/Karya";
import { Layanan } from "@/components/sections/Layanan";
import { Pengalaman } from "@/components/sections/Pengalaman";
import { Sertifikat } from "@/components/sections/Sertifikat";
import { Tentang } from "@/components/sections/Tentang";
import { Testimoni } from "@/components/sections/Testimoni";
import { Tulisan } from "@/components/sections/Tulisan";
import { getExperience, getLanding, getSections, getSkills } from "@/lib/content";
import { entitiesFromExperience, organizationLd, personLd, profilePageLd, websiteLd } from "@/lib/jsonld";
import { resolveSocials, sameAsFrom } from "@/lib/socials";
import { activeSections, type SectionId } from "@/lib/sections";
import { SITE } from "@/lib/site";

// Fase 4: Layanan sampai Kontak. Section di bawah lipatan di-stream lewat Suspense; JS interaktifnya (marquee, hover, count-up)
// baru aktif saat elemen terlihat (IntersectionObserver).
const Placeholder = () => <div className="min-h-[60svh]" aria-hidden />;
const SECTIONS: Record<Exclude<SectionId, "beranda">, (p: { index?: number }) => Promise<React.JSX.Element | null>> = {
  tentang: Tentang, keahlian: Keahlian, karya: Karya, pengalaman: Pengalaman, layanan: Layanan,
  sertifikat: Sertifikat, galeri: Galeri, testimoni: Testimoni, tulisan: Tulisan, kontak: Kontak,
};
const WITH_PLACEHOLDER = new Set<string>(["tentang", "keahlian", "karya", "pengalaman", "layanan", "kontak"]);

export default async function Home() {
  const [landing, sectionsDoc, experience, skills] = await Promise.all([getLanding(), getSections(), getExperience(), getSkills()]);
  const ent = entitiesFromExperience(experience);
  const email = landing.contact?.email || landing.hero?.email || SITE.email;
  const knowsAbout = [...SITE.knowsAbout, ...(skills.skills ?? []).map((s) => s.title ?? "")];
  // Urutan & status aktif dari settings/sections (Hero selalu pertama, Kontak selalu terakhir).
  const rest = activeSections(sectionsDoc).filter((s) => s.id !== "beranda") as (ReturnType<typeof activeSections>[number] & { id: Exclude<SectionId, "beranda"> })[];
  return (
    <div className="m-flow">
      <JsonLd
        data={[
          websiteLd(),
          personLd({
            image: landing.hero?.avatarUrl || "/logo-face.png",
            email,
            sameAs: sameAsFrom(resolveSocials(landing)),
            knowsAbout,
            worksFor: ent.worksFor,
            alumniOf: ent.alumniOf,
          }),
          profilePageLd(),
          organizationLd(ent.organization),
        ].filter(Boolean)}
      />
      <Hero hero={landing.hero ?? {}} />
      {rest.map((sec, i) => {
        const Section = SECTIONS[sec.id];
        return (
          <Suspense key={sec.id} fallback={WITH_PLACEHOLDER.has(sec.id) ? <Placeholder /> : null}>
            <Section index={i + 1} />
          </Suspense>
        );
      })}
    </div>
  );
}
