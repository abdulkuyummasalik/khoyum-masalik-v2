import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseIdDate } from "@/lib/id-date";
import { ogImage } from "@/lib/seo";
import { DATA_COLLECTIONS, DEAD_IMAGE_URLS, buildFreshData, countFresh, parsePeriod } from "@/lib/fresh-data";
import { SECTION_IDS, resolveSections } from "@/lib/sections";
import { SITE } from "@/lib/site";

const data = buildFreshData();
const all = DATA_COLLECTIONS.flatMap((c) => data[c].map((d) => ({ c, ...d })));

describe("buildFreshData", () => {
  it("deterministik dan jumlah dokumen sesuai", () => {
    expect(JSON.stringify(buildFreshData())).toBe(JSON.stringify(data));
    const n = countFresh(data);
    expect(n.projects).toBe(5);
    expect(n.gallery).toBe(6);
    expect(n.blog).toBe(5);
    expect(n.testimonials).toBe(0); // tidak ada testimoni palsu
    expect(n.services).toBe(4);
    expect(n.experience).toBe(5);
    expect(n.certificates).toBe(0);
    expect(n.about).toBe(1);
    expect(n.settings).toBe(2);
    expect(n.skills).toBeGreaterThan(20);
    expect(Object.values(n).reduce((a, b) => a + b, 0)).toBe(all.length);
  });
  it("ID unik per koleksi, tidak kosong, aman untuk path Firestore", () => {
    for (const c of DATA_COLLECTIONS) {
      const ids = data[c].map((d) => d.id);
      expect(new Set(ids).size, c).toBe(ids.length);
      for (const id of ids) expect(id, `${c}/${id}`).toMatch(/^[a-z0-9][a-z0-9-]*$/);
    }
  });
  it("semua entri konten published=true dan punya order unik menaik", () => {
    for (const c of ["projects", "gallery", "blog", "testimonials", "services", "experience", "skills"] as const) {
      const orders = data[c].map((d) => d.data.order as number);
      expect(data[c].every((d) => d.data.published === true), c).toBe(true);
      expect(orders).toEqual([...orders].sort((a, b) => a - b));
      expect(new Set(orders).size).toBe(orders.length);
    }
  });
  it("settings/sections: semua section aktif sesuai urutan default", () => {
    const s = data.settings.find((d) => d.id === "sections")!.data as Parameters<typeof resolveSections>[0];
    const r = resolveSections(s);
    expect(r.map((x) => x.id)).toEqual(SECTION_IDS);
    expect(r.every((x) => x.enabled)).toBe(true);
  });
  it("URL mati dan '#' dikosongkan; tidak ada nilai undefined", () => {
    const text = JSON.stringify(all);
    for (const u of DEAD_IMAGE_URLS) expect(text).not.toContain(u);
    expect(text).not.toContain('"#"');
    expect(text).not.toContain("undefined");
  });
  it("urutan pengalaman: SMK, Exorty, Igenia, Anagile, KM DevWorks Agency; Anagile masih membawa skill Maximo", () => {
    const co = data.experience.map((e) => String(e.data.company));
    expect(co[0]).toMatch(/WIKRAMA/);
    expect(co[3]).toMatch(/Anagile/);
    expect(co[4]).toBe("KM DEVWORKS AGENCY");
    expect(data.experience[4].data.logo).toBe("https://res.cloudinary.com/ddku7tcxr/image/upload/v1797752700/005_spbhq9.png");
    expect((data.experience[3].data.skills as string[]).join()).toMatch(/Maximo/);
    expect(data.experience[3].data.current).toBe(true);
  });
  it("tidak ada kata freelance di data bawaan", () => {
    expect(JSON.stringify(all).toLowerCase()).not.toContain("freelance");
  });
  const pub = (p: string) => path.join(process.cwd(), "public", p);
  it("gambar artikel dan galeri adalah berkas lokal yang ada (beserta pasangan OG)", () => {
    for (const d of [...data.blog.map((x) => x.data.image), ...data.gallery.map((x) => x.data.src)] as string[]) {
      expect(d, d).toMatch(/^\/content\/(blog|gallery)\/[a-z0-9-]+\.webp$/);
      expect(fs.existsSync(pub(d)), d).toBe(true);
      expect(fs.existsSync(pub(ogImage(d) as string)), ogImage(d)).toBe(true);
    }
  });
  it("artikel: isi unik (bukan teks pengisi), tanggal valid dan tidak di masa depan, ada subjudul", () => {
    const paras = data.blog.flatMap((b) => String(b.data.content).split("\n\n"));
    expect(new Set(paras).size).toBe(paras.length);
    for (const b of data.blog) {
      const t = parseIdDate(String(b.data.date));
      expect(t, String(b.data.slug)).toBeGreaterThan(0);
      expect(t).toBeLessThanOrEqual(Date.now());
      expect(String(b.data.content)).toMatch(/^## /m);
      expect(String(b.data.excerpt).length).toBeLessThanOrEqual(160);
    }
  });
  it("statistik Tentang dihitung dari data (proyek, teknologi, tahun)", () => {
    const st = (data.about[0].data.stats as { n: number; l: string }[]);
    expect(st[0].n).toBe(data.projects.length);
    expect(st[1].n).toBe(data.skills.length);
    expect(st[2].n).toBeGreaterThanOrEqual(1);
  });
  it("layanan: tepat satu disorot dan memuat Maximo", () => {
    expect(data.services.filter((d) => d.data.highlighted === true)).toHaveLength(1);
    expect(data.services.some((d) => /maximo/i.test(String(d.data.title)))).toBe(true);
  });
  it("parsePeriod", () => {
    expect(parsePeriod("Januari 2025 - Juni 2025")).toEqual({ start: "Januari 2025", end: "Juni 2025", current: false });
    expect(parsePeriod("Oktober 2026 - Sekarang")).toEqual({ start: "Oktober 2026", end: "", current: true });
    expect(parsePeriod("2026 - Sekarang")).toEqual({ start: "2026", end: "", current: true });
  });

  it("SEO bawaan terisi judul dan deskripsi terbaru (muat di batas formulir admin)", () => {
    const landing = data.settings.find((d) => d.id === "landing")!.data as { seo: { title: string; description: string } };
    expect(landing.seo.title).toBe(SITE.homeTitle);
    expect(landing.seo.description).toBe(SITE.description);
    expect(landing.seo.title.length).toBeLessThanOrEqual(100);
    expect(landing.seo.description.length).toBeLessThanOrEqual(170);
  });
});
