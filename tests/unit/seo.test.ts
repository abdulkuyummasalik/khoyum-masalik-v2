/* eslint-disable @typescript-eslint/no-explicit-any -- tes membaca keluaran JSON-LD yang bentuknya dinamis */
import { describe, expect, it } from "vitest";
import { checkBlocks, extractBlocks } from "../../scripts/jsonld-check.mjs";
import { CANONICAL_HOST, LEGACY_HOSTS, hostRedirects, isLegacyHost } from "@/lib/hosts";
import {
  blogPostingLd, breadcrumbLd, clean, creativeWorkLd, entitiesFromExperience, imageObjectLd, LD_ID, organizationLd, personLd, profilePageLd, websiteLd,
} from "@/lib/jsonld";
import { PAGE_META } from "@/lib/page-meta";
import { cmsSeo, fitDescription, pageMetadata, pageTitle, STALE_SEO, TITLE_SUFFIX } from "@/lib/seo";
import { NAMES, SITE, SITE_URL } from "@/lib/site";
import { buildSitemap } from "@/lib/sitemap";

describe("konstanta situs", () => {
  it("SITE_URL memakai www dan NAMES konsisten", () => {
    expect(SITE_URL).toBe("https://www.abdulkuyummasalik.my.id");
    expect(SITE.url).toBe(SITE_URL);
    expect(NAMES.primary).toBe("Abdul Kuyum Masalik");
    expect(NAMES.display).toBe("Khoyum Masalik");
    expect(NAMES.alternates).toEqual(expect.arrayContaining(["Abdul Khoyum Masalik", "Kuyum Masalik"]));
    expect(SITE.homeTitle).toBe("Abdul Kuyum Masalik (Khoyum Masalik): Software Engineer & IT Consultant IBM Maximo | Bogor");
    expect(SITE.intro).toBe("Abdul Kuyum Masalik (Khoyum Masalik) adalah software engineer dan IT consultant IBM Maximo di Bogor.");
  });
});

describe("hosts", () => {
  it("host lama dialihkan permanen ke www, path dan query dipertahankan", () => {
    const r = hostRedirects();
    expect(r).toHaveLength(LEGACY_HOSTS.length);
    for (const x of r) {
      expect(x.permanent).toBe(true);
      expect(x.destination).toBe(`${SITE_URL}/:path*`);
      expect(x.source).toBe("/:path*");
    }
    expect(r.map((x) => x.has[0].value)).toEqual(expect.arrayContaining(["abdulkuyummasalik.my.id", "khoyummasalik.vercel.app", "khoyummasalik.my.id", "www.khoyummasalik.my.id"]));
  });
  it("host kanonik tidak pernah dialihkan (tanpa loop)", () => {
    expect(hostRedirects().some((x) => x.has[0].value === CANONICAL_HOST)).toBe(false);
    expect(hostRedirects([CANONICAL_HOST, "a.example"]).map((x) => x.has[0].value)).toEqual(["a.example"]);
    expect(isLegacyHost(CANONICAL_HOST)).toBe(false);
  });
  it("isLegacyHost mengabaikan huruf besar dan port", () => {
    expect(isLegacyHost("Abdulkuyummasalik.my.id:443")).toBe(true);
    expect(isLegacyHost("localhost:3000")).toBe(false);
    expect(isLegacyHost(null)).toBe(false);
  });
});

describe("sitemap", () => {
  const sections = { listPages: { projects: true, blog: true, gallery: true } };
  const post = (slug: string, extra = {}) => ({ slug, title: `T ${slug}`, date: "18 Des 2026", image: `/content/blog/${slug}.webp`, ...extra });
  it("satu URL satu entri walau data dobel", () => {
    const out = buildSitemap({ projects: [], gallery: [], sections, blog: [post("a"), post("a", { updatedAt: 1_900_000_000_000 }), post("b")] });
    const urls = out.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.filter((u) => u.endsWith("/blog/a"))).toHaveLength(1);
    expect(out.find((e) => e.url.endsWith("/blog/a"))?.lastModified?.getTime()).toBe(1_900_000_000_000);
  });
  it("hanya konten published dan halaman daftar yang aktif; tanpa admin/login", () => {
    const out = buildSitemap({
      projects: [{ slug: "p1", title: "P1" }, { slug: "p2", title: "P2", published: false }],
      blog: [post("a")],
      gallery: [{ slug: "g1", alt: "G1" }],
      sections: { listPages: { projects: true, blog: false, gallery: true } },
    });
    const urls = out.map((e) => e.url);
    expect(urls).toContain(`${SITE_URL}/projects/p1`);
    expect(urls).not.toContain(`${SITE_URL}/projects/p2`);
    expect(urls).not.toContain(`${SITE_URL}/blog`);
    expect(urls).toContain(`${SITE_URL}/blog/a`);
    expect(urls.some((u) => /\/(admin|login)/.test(u))).toBe(false);
    expect(urls.every((u) => u === SITE_URL || u.startsWith(`${SITE_URL}/`))).toBe(true);
  });
  it("gambar dijadikan absolut dan entri tanpa slug diabaikan", () => {
    const out = buildSitemap({ projects: [], gallery: [], sections, blog: [post("a"), { title: "tanpa slug" }] });
    expect(out.find((e) => e.url.endsWith("/blog/a"))?.images).toEqual([`${SITE_URL}/content/blog/a.webp`]);
    expect(out.some((e) => e.url.endsWith("/undefined"))).toBe(false);
  });
});

describe("judul dan deskripsi", () => {
  it("halaman daftar: judul + sufiks ≤ 60 dan deskripsi 120-160", () => {
    for (const m of Object.values(PAGE_META)) {
      expect(m.title.length + TITLE_SUFFIX.length).toBeLessThanOrEqual(60);
      expect(fitDescription(m.description).length).toBeGreaterThanOrEqual(120);
      expect(m.description.length).toBeLessThanOrEqual(160);
    }
    const titles = Object.values(PAGE_META).map((m) => m.title);
    expect(new Set(titles).size).toBe(titles.length);
  });
  it("pageTitle memakai template bila muat, absolute ≤ 60 bila tidak", () => {
    expect(pageTitle("Semua Proyek")).toBe("Semua Proyek");
    const long = pageTitle("Migrasi IBM Maximo 7 ke 9: persiapan UAT yang sering terlewat");
    expect(typeof long).toBe("object");
    expect((long as { absolute: string }).absolute.length).toBeLessThanOrEqual(60);
  });
  it("fitDescription melengkapi yang pendek dan memotong yang panjang", () => {
    expect(fitDescription("Singkat.").length).toBeGreaterThanOrEqual(120);
    expect(fitDescription("x".repeat(400)).length).toBeLessThanOrEqual(160);
  });
  it("pageMetadata: canonical absolut host www dan tanpa gambar eksplisit (memakai opengraph-image)", () => {
    const m = pageMetadata({ title: "Tulisan", description: "d", path: "/blog" });
    expect(m.alternates?.canonical).toBe("/blog");
    expect(JSON.stringify(m.openGraph)).not.toMatch(/images/);
    expect(JSON.stringify(m.twitter)).toMatch(/summary_large_image/);
  });
});

describe("override SEO dari CMS", () => {
  it("nilai admin dipakai; kosong atau sisa seed lama memakai default kode", () => {
    expect(cmsSeo("Judul buatan admin", "default")).toBe("Judul buatan admin");
    expect(cmsSeo("", "default")).toBe("default");
    expect(cmsSeo(undefined, "default")).toBe("default");
    for (const s of STALE_SEO) expect(cmsSeo(s, "default")).toBe("default");
  });
});

describe("JSON-LD", () => {
  const person = personLd({ image: "/logo-face.png", email: "a@b.co", sameAs: ["https://github.com/x", "https://github.com/x"], knowsAbout: ["React", "React", ""], worksFor: { name: "PT Anagile Kharisma Utama" }, alumniOf: { name: "SMK Wikrama Bogor" } });
  it("clean membuang field kosong secara rekursif", () => {
    expect(clean({ a: "", b: [], c: { d: null, e: [""] }, f: "ok", g: [1, "", null] })).toEqual({ f: "ok", g: [1] });
  });
  it("Person: @id, nama, alternateName, alamat, dedupe, URL absolut", () => {
    expect(person["@id"]).toBe("https://www.abdulkuyummasalik.my.id/#person");
    expect(person.name).toBe("Abdul Kuyum Masalik");
    expect(person.alternateName).toEqual(expect.arrayContaining(["Khoyum Masalik", "Abdul Khoyum Masalik"]));
    expect(person.address).toEqual({ "@type": "PostalAddress", addressLocality: "Bogor", addressCountry: "ID" });
    expect(person.sameAs).toEqual(["https://github.com/x"]);
    expect(person.knowsAbout).toEqual(["React"]);
    expect(person.image).toBe(`${SITE_URL}/logo-face.png`);
  });
  it("Person tanpa email/worksFor tidak memuat field itu", () => {
    const p = personLd({ sameAs: [], knowsAbout: [] }) as Record<string, unknown>;
    for (const k of ["email", "worksFor", "alumniOf", "sameAs", "knowsAbout", "image"]) expect(p).not.toHaveProperty(k);
  });
  it("WebSite tanpa SearchAction, ProfilePage mengacu ke Person", () => {
    const w = websiteLd() as Record<string, unknown>;
    expect(JSON.stringify(w)).not.toMatch(/SearchAction/);
    expect(w.name).toBe("Abdul Kuyum Masalik");
    expect(w.alternateName).toEqual(["Khoyum Masalik", "Abdul Khoyum Masalik"]);
    expect(w.inLanguage).toBe("id");
    expect((profilePageLd() as { mainEntity: unknown }).mainEntity).toEqual({ "@id": LD_ID.person });
  });
  it("entitiesFromExperience: worksFor = kerja berjalan non-founder, organisasi = founder, alumniOf = pendidikan", () => {
    const e = entitiesFromExperience([
      { company: "SMK WIKRAMA BOGOR", kind: "education" },
      { company: "PT. EXORTY INDONESIA", role: "Fullstack Developer" },
      { company: "PT Anagile Kharisma Utama", role: "Application Developer", current: true },
      { company: "KM DEVWORKS AGENCY", role: "Founder & Software Engineer", current: true, logo: "https://x/y.png" },
    ]);
    expect(e.worksFor).toEqual({ name: "PT Anagile Kharisma Utama" });
    expect(e.alumniOf).toEqual({ name: "SMK WIKRAMA BOGOR" });
    expect(e.organization?.name).toBe("KM DEVWORKS AGENCY");
    expect(organizationLd(null)).toBeNull();
    const org = organizationLd(e.organization) as Record<string, unknown>;
    expect(org.founder).toEqual({ "@id": LD_ID.person });
    expect(org).not.toHaveProperty("url");
  });
  it("tanpa pekerjaan berjalan: worksFor kosong, bukan karangan", () => {
    expect(entitiesFromExperience([{ company: "X", role: "Dev" }]).worksFor).toBeUndefined();
  });
  it("BlogPosting, CreativeWork, ImageObject, Breadcrumb memakai host www dan author → #person", () => {
    const post = blogPostingLd({ slug: "a", title: "T", excerpt: "e", image: "/content/blog/a-og.jpg", published: "2026-12-18T00:00:00.000Z" }) as Record<string, any>
    expect(post.image).toBe(`${SITE_URL}/content/blog/a-og.jpg`);
    expect(post.author["@id"]).toBe(LD_ID.person);
    expect(post.publisher["@id"]).toBe(LD_ID.person);
    expect(post.dateModified).toBe(post.datePublished);
    expect(creativeWorkLd({ slug: "p", title: "P" })["@id"]).toBe(`${SITE_URL}/projects/p#work`);
    expect(imageObjectLd({ slug: "g", title: "G", src: "/content/gallery/g.webp" }).contentUrl).toBe(`${SITE_URL}/content/gallery/g.webp`);
    const bc = breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Tulisan", path: "/blog" }]) as Record<string, any>
    expect(bc.itemListElement.map((i: { item: string }) => i.item)).toEqual([`${SITE_URL}/`, `${SITE_URL}/blog`]);
    expect(bc.itemListElement.map((i: { position: number }) => i.position)).toEqual([1, 2]);
  });
});

describe("skrip validasi JSON-LD", () => {
  const wrap = (o: unknown) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
  it("blok yang dibangun pembentuk lolos validasi (termasuk referensi @id)", () => {
    const html = wrap([websiteLd(), personLd({ sameAs: ["https://github.com/x"], knowsAbout: ["React"] }), profilePageLd(), breadcrumbLd([{ name: "Beranda", path: "/" }])]);
    expect(checkBlocks(extractBlocks(html))).toEqual([]);
  });
  it("mendeteksi JSON rusak, field kosong, domain lama, @id asing, dan referensi hilang", () => {
    expect(checkBlocks(["{bukan json"]).join()).toMatch(/tidak valid/);
    expect(checkBlocks([JSON.stringify({ "@type": "Thing", name: "" })]).join()).toMatch(/field kosong/);
    expect(checkBlocks([JSON.stringify({ "@type": "Thing", sameAs: "https://khoyummasalik.vercel.app" })]).join()).toMatch(/domain lama/);
    expect(checkBlocks([JSON.stringify({ "@type": "Thing", "@id": "https://example.com/#x" })]).join()).toMatch(/bukan host kanonik/);
    expect(checkBlocks([JSON.stringify({ "@type": "Thing", "@id": `${SITE_URL}/#a`, parent: { "@id": `${SITE_URL}/#nope` } })]).join()).toMatch(/tidak ada/);
  });
});

describe("referensi @id lintas halaman", () => {
  it("halaman dalam boleh merujuk #person/#website dari beranda", () => {
    const html = JSON.stringify(blogPostingLd({ slug: "a", title: "T" }));
    expect(checkBlocks([html])).toEqual([]);
  });
});
