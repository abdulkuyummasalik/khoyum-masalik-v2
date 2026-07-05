import { Helmet } from "react-helmet";
import { useSettings } from "../context/SettingsContext";

export const Seo = ({ pageKey }) => {
  const { seo: seoConfig } = useSettings();


  if (!seoConfig || !seoConfig.pages || !seoConfig.site) return null;

  const pageSeo = seoConfig.pages[pageKey];

  if (!pageSeo) return null;

  const url = `${seoConfig.site.url}${pageSeo.path}`;
  const image = seoConfig.site.defaultImage;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: seoConfig.site.name,
      url: seoConfig.site.url,
    },
    {
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Khoyum Masalik",
      url: seoConfig.site.url,
      image: seoConfig.site.defaultImage,
      jobTitle: "Software Engineer",
      alumniOf: "SMK Wikrama Bogor",
      sameAs: [
        "https://github.com/Khoyum28",
        "https://www.linkedin.com/in/khoyum-masalik"
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: pageSeo.title,
      description: pageSeo.description,
      url: url,
    }
  ];

  return (
    <>
      <Helmet>
        {/* Canonical URL */}
        <link rel="canonical" href={url} />

        {/* Primary Meta Tags */}
        <title>{pageSeo.title}</title>
        <meta name="title" content={pageSeo.title} />
        <meta name="description" content={pageSeo.description} />
        <meta name="author" content="Khoyum Masalik" />
        <meta name="robots" content="index, follow" />
        <meta name="language" content="Indonesian" />
        {pageSeo.keywords && (
          <meta name="keywords" content={pageSeo.keywords.join(", ")} />
        )}

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={pageSeo.title} />
        <meta property="og:description" content={pageSeo.description} />
        <meta property="og:image" content={image} />
        <meta property="og:site_name" content={seoConfig.site.name} />
        <meta property="og:locale" content="id_ID" />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content={url} />
        <meta property="twitter:title" content={pageSeo.title} />
        <meta property="twitter:description" content={pageSeo.description} />
        <meta property="twitter:image" content={image} />
        <meta property="twitter:creator" content="@khoyum_28" />
      </Helmet>

      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
};

export default Seo;
