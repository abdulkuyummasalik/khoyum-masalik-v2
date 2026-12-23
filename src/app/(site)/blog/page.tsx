import type { Metadata } from "next";
import { BlogBrowser, type PostCardData } from "@/components/BlogBrowser";
import { MiniFooter } from "@/components/MiniFooter";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { JsonLd } from "@/components/ui/JsonLd";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { getPosts, getSections } from "@/lib/content";
import { listPageEnabled } from "@/lib/sections";
import { notFound } from "next/navigation";
import { readTimeId } from "@/lib/format";
import { absUrl, breadcrumbLd, ogImage, pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "Tulisan & Catatan",
  description: "Catatan teknis Khoyum Masalik tentang pengembangan web, performa, desain antarmuka, dan pengalaman membangun sistem.",
  path: "/blog",
});

export default async function BlogPage() {
  if (!listPageEnabled(await getSections(), "blog")) notFound();
  const posts = await getPosts();
  const cards: PostCardData[] = posts.map((p) => ({
    slug: p.slug as string,
    title: p.title as string,
    excerpt: p.excerpt,
    image: p.image,
    tag: p.tags?.[0],
    tags: p.tags ?? [],
    date: p.date,
    readTime: readTimeId(p.readTime),
  }));
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Tulisan", path: "/blog" }]),
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            name: `Tulisan & catatan — ${SITE.name}`,
            url: absUrl("/blog"),
            blogPost: posts.slice(0, 10).map((p) => ({ "@type": "BlogPosting", headline: p.title, url: absUrl(`/blog/${p.slug}`), image: ogImage(p.image) ? absUrl(ogImage(p.image) as string) : undefined })),
          },
        ]}
      />
      <div className="bg-ink pb-24 pt-32 text-paper md:pb-36 md:pt-44">
        <div className="container-km">
          <Breadcrumb items={[{ label: "Beranda", href: "/" }, { label: "Tulisan" }]} className="text-mute" />
          <SplitHeading
            as="h1"
            parts={[{ text: "Tulisan" }, { text: "&" }, { text: "catatan", kind: "serif" }]}
            className="mt-6 text-[clamp(3.25rem,10vw,156px)]"
          />
          <div className="mt-12 md:mt-16">
            {cards.length ? <BlogBrowser posts={cards} /> : <p className="border-y border-line py-10 text-mute">Tulisan segera hadir.</p>}
          </div>
        </div>
      </div>
      <MiniFooter />
    </>
  );
}
