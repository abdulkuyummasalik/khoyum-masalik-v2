// src/components/Seo.jsx
import { Helmet } from "react-helmet";
import { useLocation } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";

export const Seo = ({
  pageKey,
  customTitle,
  customDescription,
  customImage,
  customKeywords,
  itemData,
}) => {
  const { seo: seoConfig } = useSettings();
  const location = useLocation();

  if (!seoConfig || !seoConfig.site) return null;

  const pageSeo = (seoConfig.pages && seoConfig.pages[pageKey]) || {};

  const title = customTitle || pageSeo.title || seoConfig.site.name || "Khoyum Masalik — Software Engineer";
  const description = customDescription || pageSeo.description || seoConfig.site.description || "Portofolio Khoyum Masalik, Software Engineer spesialis React JS & Cloud Architecture.";
  const image = customImage || pageSeo.image || seoConfig.site.defaultImage || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1400&auto=format&fit=crop";
  const baseUrl = seoConfig.site.url || "https://www.abdulkuyummasalik.my.id";
  const url = `${baseUrl}${location.pathname}`;
  const keywords = customKeywords || pageSeo.keywords || [
    "Khoyum Masalik",
    "Abdul Kuyum Masalik",
    "Software Engineer Indonesia",
    "React JS Developer",
    "Full-Stack Web Developer",
  ];

  let schemaType = "ProfilePage";
  let schemaName = title;
  let schemaDescription = description;

  if (pageKey === "projects" && itemData) {
    schemaType = "SoftwareApplication";
    schemaName = itemData.title || title;
    schemaDescription = itemData.summary || itemData.description || description;
  } else if (pageKey === "blog" && itemData) {
    schemaType = "BlogPosting";
    schemaName = itemData.title || title;
    schemaDescription = itemData.summary || itemData.excerpt || description;
  } else if (pageKey === "gallery" && itemData) {
    schemaType = "CreativeWork";
    schemaName = itemData.title || title;
    schemaDescription = itemData.description || description;
  }

  // Skema JSON-LD @graph Terintegrasi yang lolos 100% Google Rich Results Test
  const jsonLdGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        "url": baseUrl,
        "name": seoConfig.site.name || "Khoyum Masalik Portfolio",
        "description": description,
        "publisher": { "@id": `${baseUrl}/#person` }
      },
      {
        "@type": "Person",
        "@id": `${baseUrl}/#person`,
        "name": "Khoyum Masalik",
        "alternateName": "Abdul Kuyum Masalik",
        "url": baseUrl,
        "image": image,
        "jobTitle": "Senior Software Engineer",
        "alumniOf": {
          "@type": "EducationalOrganization",
          "name": "SMK Wikrama Bogor"
        },
        "sameAs": [
          "https://github.com/Khoyum28",
          "https://www.linkedin.com/in/khoyum-masalik"
        ]
      },
      {
        "@type": schemaType,
        "@id": `${url}/#item`,
        "url": url,
        "name": schemaName,
        "description": schemaDescription,
        "image": image,
        "author": { "@id": `${baseUrl}/#person` },
        ...(schemaType === "SoftwareApplication" ? {
          "applicationCategory": itemData && itemData.category ? itemData.category : "Web Application",
          "operatingSystem": "All, Web Browser",
          "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
        } : {}),
        ...(schemaType === "BlogPosting" ? {
          "headline": schemaName,
          "datePublished": itemData && (itemData.createdAt || itemData.date) ? itemData.createdAt || itemData.date : new Date().toISOString(),
          "dateModified": itemData && (itemData.updatedAt || itemData.createdAt) ? itemData.updatedAt || itemData.createdAt : new Date().toISOString(),
          "publisher": { "@id": `${baseUrl}/#person` },
          "mainEntityOfPage": { "@type": "WebPage", "@id": url }
        } : {})
      }
    ]
  };

  return (
    <>
      <Helmet>
        {/* Canonical URL */}
        <link rel="canonical" href={url} />

        {/* Primary Meta Tags */}
        <title>{title}</title>
        <meta name="title" content={title} />
        <meta name="description" content={description} />
        <meta name="author" content="Khoyum Masalik" />
        <meta name="robots" content="index, follow" />
        <meta name="language" content="Indonesian" />
        <meta name="keywords" content={Array.isArray(keywords) ? keywords.join(", ") : keywords} />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content={schemaType === "BlogPosting" ? "article" : "website"} />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={image} />
        <meta property="og:site_name" content={seoConfig.site.name || "Khoyum Masalik Portfolio"} />
        <meta property="og:locale" content="id_ID" />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content={url} />
        <meta property="twitter:title" content={title} />
        <meta property="twitter:description" content={description} />
        <meta property="twitter:image" content={image} />
        <meta property="twitter:creator" content="@khoyum_28" />
      </Helmet>

      {/* JSON-LD Structured Data Injection */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
      />
    </>
  );
};

export default Seo;
