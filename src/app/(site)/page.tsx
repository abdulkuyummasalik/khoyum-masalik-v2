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
import { getLanding } from "@/lib/content";
import { SITE } from "@/lib/site";

// Fase 4: Layanan sampai Kontak. Section di bawah lipatan di-stream lewat Suspense; JS interaktifnya (marquee, hover, count-up)
// baru aktif saat elemen terlihat (IntersectionObserver).
const Placeholder = () => <div className="min-h-[60svh]" aria-hidden />;

export default async function Home() {
  const landing = await getLanding();
  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": `${SITE.url}/#website`,
            url: SITE.url,
            name: SITE.name,
            description: SITE.description,
            inLanguage: "id-ID",
            publisher: { "@id": `${SITE.url}/#person` },
          },
          {
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            "@id": `${SITE.url}/#profile`,
            url: SITE.url,
            name: `${SITE.name} — ${SITE.jobTitle}`,
            inLanguage: "id-ID",
            isPartOf: { "@id": `${SITE.url}/#website` },
            mainEntity: { "@id": `${SITE.url}/#person` },
          },
        ]}
      />
      <Hero hero={landing.hero ?? {}} />
      <Suspense fallback={<Placeholder />}>
        <Tentang />
      </Suspense>
      <Suspense fallback={<Placeholder />}>
        <Keahlian />
      </Suspense>
      <Suspense fallback={<Placeholder />}>
        <Karya />
      </Suspense>
      <Suspense fallback={<Placeholder />}>
        <Pengalaman />
      </Suspense>
      <Suspense fallback={<Placeholder />}>
        <Layanan />
      </Suspense>
      <Suspense fallback={null}>
        <Sertifikat />
      </Suspense>
      <Suspense fallback={null}>
        <Galeri />
      </Suspense>
      <Suspense fallback={null}>
        <Testimoni />
      </Suspense>
      <Suspense fallback={null}>
        <Tulisan />
      </Suspense>
      <Suspense fallback={<Placeholder />}>
        <Kontak />
      </Suspense>
    </>
  );
}
