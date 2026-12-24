import type { Metadata, Viewport } from "next";
import { Anton, Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { preconnect } from "react-dom";
import { getLanding } from "@/lib/content";
import { cmsSeo } from "@/lib/seo";
import { ACCENTS, NAMES, SITE, SITE_URL } from "@/lib/site";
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
  metadataBase: new URL(SITE_URL),
  title: { default: SITE.homeTitle, template: `%s | ${NAMES.primary}` },
  description: SITE.description,
  applicationName: NAMES.primary,
  authors: [{ name: NAMES.primary, url: SITE_URL }],
  openGraph: { type: "website", locale: SITE.locale, siteName: NAMES.primary, url: SITE_URL },
  twitter: { card: "summary_large_image" },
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
  creator: NAMES.primary,
  category: "technology",
  formatDetection: { telephone: false, email: false, address: false },
  alternates: { canonical: "/", types: { "application/rss+xml": [{ url: "/blog/feed.xml", title: `Tulisan — ${NAMES.primary}` }] } },
  // Verifikasi Bing opsional (Google sudah terverifikasi lewat properti Domain). Dirender hanya bila env terisi.
  ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { verification: { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } } } : {}),
  // Preview/branch deployment Vercel tidak boleh terindeks.
  ...(process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production" ? { robots: { index: false, follow: false } } : {}),
};

/** SEO bawaan situs dapat diubah dari admin (settings/landing.seo); kosong → konstanta SITE. Gambar OG: file opengraph-image per halaman, kecuali CMS menetapkan ogImage sendiri. */
export async function generateMetadata(): Promise<Metadata> {
  const seo = (await getLanding()).seo ?? {};
  const title = cmsSeo(seo.title, SITE.homeTitle);
  const description = cmsSeo(seo.description, SITE.description);
  const ogUrl = /^https?:\/\//.test(seo.ogImage?.trim() ?? "") ? (seo.ogImage as string).trim() : null;
  return {
    ...baseMetadata,
    title: { default: title, template: `%s | ${NAMES.primary}` },
    description,
    openGraph: { ...baseMetadata.openGraph, title, description, ...(ogUrl ? { images: [ogUrl] } : {}) },
    twitter: { ...baseMetadata.twitter, title, description, ...(ogUrl ? { images: [ogUrl] } : {}) },
  };
}

export const viewport: Viewport = { themeColor: "#0d0d0e", colorScheme: "dark" };

// Terapkan aksen tersimpan sebelum paint (tanpa flash).
const accentScript = `try{var P=/^\\/(admin|login)(\\/|$)/.test(location.pathname);var a=localStorage.getItem('km-accent');if(!P&&a&&${JSON.stringify(
  Object.keys(ACCENTS),
)}.indexOf(a)>-1&&a!=='signal')document.documentElement.setAttribute('data-accent',a);if(!P&&!sessionStorage.getItem('km-pre')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){if(location.pathname==='/')document.documentElement.setAttribute('data-preload','1');else sessionStorage.setItem('km-pre','1')}}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Gambar proyek datang dari Cloudinary: buka koneksi lebih awal. Gambar artikel/galeri bawaan ada di /content.
  preconnect("https://res.cloudinary.com");
  return (
    <html
      lang="id"
      className={`${anton.variable} ${instrument.variable} ${jakarta.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: accentScript }} />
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
