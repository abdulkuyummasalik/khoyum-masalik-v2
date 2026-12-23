import type { Metadata, Viewport } from "next";
import { Anton, Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { preconnect } from "react-dom";
import { getLanding } from "@/lib/content";
import { resolveSocials, sameAsFrom } from "@/lib/socials";
import { ACCENTS, SITE } from "@/lib/site";
import "./globals.css";

const anton = Anton({ subsets: ["latin"], weight: "400", display: "swap", variable: "--font-anton" });
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
  variable: "--font-instrument",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "800"],
  display: "swap",
  variable: "--font-jakarta",
});
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: "500", display: "swap", variable: "--font-jetbrains" });

const baseMetadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.homeTitle, template: `%s — ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  openGraph: { type: "website", locale: SITE.locale, siteName: SITE.name, url: SITE.url, images: ["/og-default.png"] },
  twitter: { card: "summary_large_image", images: ["/og-default.png"] },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  creator: SITE.name,
  category: "technology",
  formatDetection: { telephone: false, email: false, address: false },
  alternates: { canonical: "/", types: { "application/rss+xml": [{ url: "/blog/feed.xml", title: `Tulisan — ${SITE.name}` }] } },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } } : {}),
  // Preview/branch deployment Vercel tidak boleh terindeks.
  ...(process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production" ? { robots: { index: false, follow: false } } : {}),
};

/** SEO bawaan situs dapat diubah dari admin (settings/landing.seo); kosong → konstanta SITE. */
export async function generateMetadata(): Promise<Metadata> {
  const seo = (await getLanding()).seo ?? {};
  const title = seo.title?.trim() || SITE.homeTitle;
  const description = seo.description?.trim() || SITE.description;
  const og = /^https?:\/\//.test(seo.ogImage?.trim() ?? "") ? (seo.ogImage as string).trim() : "/og-default.png";
  return {
    ...baseMetadata,
    title: { default: title, template: `%s — ${SITE.name}` },
    description,
    openGraph: { ...baseMetadata.openGraph, title, description, images: [og] },
    twitter: { ...baseMetadata.twitter, title, description, images: [og] },
  };
}

export const viewport: Viewport = { themeColor: "#0d0d0e", colorScheme: "dark" };

// Terapkan aksen tersimpan sebelum paint (tanpa flash).
const accentScript = `try{var P=/^\\/(admin|login)(\\/|$)/.test(location.pathname);var a=localStorage.getItem('km-accent');if(!P&&a&&${JSON.stringify(
  Object.keys(ACCENTS),
)}.indexOf(a)>-1&&a!=='signal')document.documentElement.setAttribute('data-accent',a);if(!P&&!sessionStorage.getItem('km-pre')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.setAttribute('data-preload','1')}catch(e){}`;

const personLd = (sameAs: string[]) => ({
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE.url}/#person`,
  name: SITE.name,
  alternateName: "Abdul Kuyum Masalik",
  jobTitle: SITE.jobTitle,
  description: SITE.description,
  url: SITE.url,
  image: { "@type": "ImageObject", url: `${SITE.url}/logo-face.png`, width: 512, height: 512 },
  email: `mailto:${SITE.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Bogor", addressCountry: "ID" },
  worksFor: { "@type": "Organization", name: "PT. Anagile Kharisma Utama" },
  alumniOf: { "@type": "EducationalOrganization", name: "SMK Wikrama Bogor" },
  knowsAbout: SITE.knowsAbout,
  sameAs,
});

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Gambar proyek datang dari Cloudinary: buka koneksi lebih awal. Gambar artikel/galeri bawaan ada di /content.
  preconnect("https://res.cloudinary.com");
  // sameAs mengikuti data CMS yang sama dengan tombol sosial (lib/socials.ts).
  const sameAs = sameAsFrom(resolveSocials(await getLanding()));
  return (
    <html
      lang="id"
      className={`${anton.variable} ${instrument.variable} ${jakarta.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: accentScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd(sameAs)).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>
        <a
          href="#konten"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-signal focus:px-5 focus:py-3 focus:font-semibold focus:text-ink"
        >
          Lewati ke konten
        </a>
        <main id="konten">{children}</main>
      </body>
    </html>
  );
}
