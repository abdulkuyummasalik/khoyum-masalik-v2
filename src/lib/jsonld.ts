// Pembentuk JSON-LD terpusat (murni, bisa diuji). Semua data datang dari CMS/site.ts; tidak ada data karangan.
// `clean()` membuang nilai kosong (null, undefined, "", [], {}) supaya tidak ada field kosong di keluaran.
import { NAMES, SITE, SITE_URL } from "@/lib/site";

const CONTEXT = "https://schema.org";
export const LD_ID = {
  website: `${SITE_URL}/#website`,
  person: `${SITE_URL}/#person`,
  profile: `${SITE_URL}/#profile`,
  org: `${SITE_URL}/#organization`,
} as const;

type Json = Record<string, unknown>;
const isEmpty = (v: unknown): boolean =>
  v == null || v === "" || (Array.isArray(v) && v.length === 0) || (typeof v === "object" && !Array.isArray(v) && Object.keys(v as object).length === 0);

/** Buang field kosong secara rekursif. */
export function clean<T>(v: T): T {
  if (Array.isArray(v)) return v.map(clean).filter((x) => !isEmpty(x)) as unknown as T;
  if (v && typeof v === "object") {
    const out: Json = {};
    for (const [k, x] of Object.entries(v as Json)) {
      const c = clean(x);
      if (!isEmpty(c)) out[k] = c;
    }
    return out as T;
  }
  return v;
}

export const abs = (p?: string): string | undefined => (!p ? undefined : /^https?:\/\//.test(p) ? p : `${SITE_URL}${p.startsWith("/") ? "" : "/"}${p}`);

const uniq = (list: (string | undefined)[]) => [...new Set(list.map((s) => s?.trim()).filter((s): s is string => !!s))];

export const websiteLd = () =>
  clean({
    "@context": CONTEXT,
    "@type": "WebSite",
    "@id": LD_ID.website,
    name: NAMES.primary,
    alternateName: NAMES.alternates.slice(0, 2),
    url: SITE_URL,
    description: SITE.description,
    inLanguage: "id",
    publisher: { "@id": LD_ID.person },
  });

export type PersonInput = {
  image?: string;
  /** Hanya bila memang tampil publik di situs. */
  email?: string;
  sameAs: string[];
  knowsAbout: string[];
  worksFor?: { name: string; url?: string };
  alumniOf?: { name: string };
};

export const personLd = (i: PersonInput) =>
  clean({
    "@context": CONTEXT,
    "@type": "Person",
    "@id": LD_ID.person,
    name: NAMES.primary,
    alternateName: [...NAMES.alternates],
    jobTitle: SITE.jobTitleFull,
    description: SITE.intro,
    url: SITE_URL,
    image: abs(i.image),
    email: i.email ? `mailto:${i.email}` : undefined,
    address: { "@type": "PostalAddress", addressLocality: "Bogor", addressCountry: "ID" },
    worksFor: i.worksFor ? { "@type": "Organization", name: i.worksFor.name, url: i.worksFor.url } : undefined,
    alumniOf: i.alumniOf ? { "@type": "EducationalOrganization", name: i.alumniOf.name } : undefined,
    knowsAbout: uniq(i.knowsAbout),
    sameAs: uniq(i.sameAs),
  });

export const profilePageLd = () =>
  clean({
    "@context": CONTEXT,
    "@type": "ProfilePage",
    "@id": LD_ID.profile,
    url: SITE_URL,
    name: SITE.homeTitle,
    inLanguage: "id",
    isPartOf: { "@id": LD_ID.website },
    mainEntity: { "@id": LD_ID.person },
  });

/** Organisasi milik sendiri (mis. KM DevWorks). Hanya dipakai bila datanya ada di CMS; `url` hanya bila ada. */
export const organizationLd = (o: { name: string; logo?: string; url?: string; description?: string } | null) =>
  o?.name
    ? clean({
        "@context": CONTEXT,
        "@type": "Organization",
        "@id": LD_ID.org,
        name: o.name,
        url: o.url,
        logo: abs(o.logo),
        description: o.description,
        founder: { "@id": LD_ID.person },
      })
    : null;

/** Referensi penulis yang konsisten (@id sama dengan Person di beranda). */
export const authorRef = () => ({ "@type": "Person", "@id": LD_ID.person, name: NAMES.primary, url: SITE_URL });

export const breadcrumbLd = (items: { name: string; path: string }[]) =>
  clean({
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  });

export const blogPostingLd = (p: {
  slug: string; title: string; excerpt?: string; image?: string; tags?: string[]; published?: string; modified?: string; words?: number;
}) =>
  clean({
    "@context": CONTEXT,
    "@type": "BlogPosting",
    "@id": `${SITE_URL}/blog/${p.slug}#post`,
    headline: p.title,
    description: p.excerpt,
    image: abs(p.image),
    mainEntityOfPage: `${SITE_URL}/blog/${p.slug}`,
    url: `${SITE_URL}/blog/${p.slug}`,
    inLanguage: "id",
    datePublished: p.published,
    dateModified: p.modified || p.published,
    articleSection: p.tags?.[0],
    keywords: p.tags?.join(", "),
    wordCount: p.words,
    author: authorRef(),
    publisher: authorRef(),
  });

export const creativeWorkLd = (p: { slug: string; title: string; description?: string; image?: string; category?: string; tags?: string[]; year?: string }) =>
  clean({
    "@context": CONTEXT,
    "@type": "CreativeWork",
    "@id": `${SITE_URL}/projects/${p.slug}#work`,
    name: p.title,
    url: `${SITE_URL}/projects/${p.slug}`,
    description: p.description,
    image: abs(p.image),
    genre: p.category,
    keywords: p.tags?.join(", "),
    dateCreated: p.year,
    inLanguage: "id",
    author: authorRef(),
    creator: authorRef(),
  });

export const imageObjectLd = (g: { slug: string; title: string; description?: string; src?: string; tags?: string[] }) =>
  clean({
    "@context": CONTEXT,
    "@type": "ImageObject",
    "@id": `${SITE_URL}/gallery/${g.slug}#image`,
    name: g.title,
    description: g.description,
    contentUrl: abs(g.src),
    url: `${SITE_URL}/gallery/${g.slug}`,
    keywords: g.tags?.join(", "),
    inLanguage: "id",
    creator: authorRef(),
    creditText: NAMES.primary,
  });

export const collectionPageLd = (c: { path: string; name: string; description?: string; parts: { name: string; path: string }[] }) =>
  clean({
    "@context": CONTEXT,
    "@type": "CollectionPage",
    "@id": `${SITE_URL}${c.path}#page`,
    name: c.name,
    description: c.description,
    url: abs(c.path),
    inLanguage: "id",
    isPartOf: { "@id": LD_ID.website },
    about: { "@id": LD_ID.person },
    hasPart: c.parts.slice(0, 12).map((p) => ({ "@type": "CreativeWork", name: p.name, url: abs(p.path) })),
  });

// ── Penentuan data Person dari CMS ──────────────────────────────────────────────────
export type ExpLike = { company?: string; role?: string; kind?: string; current?: boolean; logo?: string; description?: string };
const FOUNDER = /founder|pendiri|owner|pemilik/i;

/** worksFor = pekerjaan berjalan (bukan pendiri); alumniOf = pendidikan; organisasi = entri berjalan sebagai pendiri. */
export function entitiesFromExperience(rows: ExpLike[]) {
  const company = (e: ExpLike) => e.company?.replace(/\s+-\s+Kota\s+.*$/i, "").trim();
  const running = rows.filter((e) => e.kind !== "education" && e.current && e.company);
  const job = running.find((e) => !FOUNDER.test(e.role ?? ""));
  const own = running.find((e) => FOUNDER.test(e.role ?? ""));
  const edu = rows.find((e) => e.kind === "education" && e.company);
  return {
    worksFor: job ? { name: company(job) as string } : undefined,
    alumniOf: edu ? { name: company(edu) as string } : undefined,
    organization: own ? { name: company(own) as string, logo: own.logo } : null,
  };
}


export const blogLd = (posts: { slug: string; title: string; image?: string }[]) =>
  clean({
    "@context": CONTEXT,
    "@type": "Blog",
    "@id": `${SITE_URL}/blog#blog`,
    name: `Tulisan dan catatan teknis — ${NAMES.primary}`,
    url: `${SITE_URL}/blog`,
    inLanguage: "id",
    author: authorRef(),
    publisher: authorRef(),
    blogPost: posts.slice(0, 10).map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${SITE_URL}/blog/${p.slug}`, image: abs(p.image) })),
  });
