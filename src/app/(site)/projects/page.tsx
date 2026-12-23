import type { Metadata } from "next";
import { MiniFooter } from "@/components/MiniFooter";
import { ProjectsBrowser, type ProjectCardData } from "@/components/ProjectsBrowser";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { JsonLd } from "@/components/ui/JsonLd";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { getProjects, getSections } from "@/lib/content";
import { listPageEnabled } from "@/lib/sections";
import { notFound } from "next/navigation";
import { rowTitle, yearOf } from "@/lib/format";
import { absUrl, breadcrumbLd, pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "Semua Proyek",
  description: "Kumpulan proyek aplikasi web, sistem kustom, dan backend karya Khoyum Masalik, lengkap dengan studi kasus dan teknologi yang dipakai.",
  path: "/projects",
});

export default async function ProjectsPage() {
  if (!listPageEnabled(await getSections(), "projects")) notFound();
  const projects = await getProjects();
  const items: ProjectCardData[] = projects.map((p) => ({
    slug: p.slug as string,
    title: rowTitle(p.title as string),
    category: p.category ?? "",
    image: p.image,
    meta: [p.category, p.year ? yearOf(p.year) : yearOf(p.createdAt)].filter(Boolean).join(" · "),
  }));
  const years = projects.map((p) => Number(yearOf(p.year ?? p.createdAt))).filter((n) => n > 1990);
  const range = years.length ? (Math.min(...years) === Math.max(...years) ? `${years[0]}` : `${Math.min(...years)}–${Math.max(...years)}`) : "";

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Proyek", path: "/projects" }]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Semua proyek",
            url: absUrl("/projects"),
            isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
            hasPart: projects.slice(0, 12).map((p) => ({ "@type": "CreativeWork", name: p.title, url: absUrl(`/projects/${p.slug}`) })),
          },
        ]}
      />
      <div className="bg-ink pb-24 pt-32 text-paper md:pb-36 md:pt-44">
        <div className="container-km">
          <Breadcrumb items={[{ label: "Beranda", href: "/" }, { label: "Proyek" }]} className="text-mute" />
          <SplitHeading
            as="h1"
            parts={[{ text: "Semua" }, { text: "proyek", kind: "serif" }]}
            className="mt-6 text-[clamp(3.5rem,11vw,156px)]"
          />
          <p className="label-mono mt-6 text-mute">
            {items.length} proyek{range ? ` · ${range}` : ""}
          </p>
          <div className="mt-12 md:mt-16">
            {items.length ? (
              <ProjectsBrowser items={items} />
            ) : (
              <p className="border-y border-line py-10 text-mute">Proyek segera hadir.</p>
            )}
          </div>
        </div>
      </div>
      <MiniFooter />
    </>
  );
}
