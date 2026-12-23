import { describe, expect, it } from "vitest";
import { DATA_COLLECTIONS, DEAD_IMAGE_URLS, buildFreshData, countFresh, parsePeriod } from "@/lib/fresh-data";
import { SECTION_IDS, resolveSections } from "@/lib/sections";

const data = buildFreshData();
const all = DATA_COLLECTIONS.flatMap((c) => data[c].map((d) => ({ c, ...d })));

describe("buildFreshData", () => {
  it("deterministik dan jumlah dokumen sesuai", () => {
    expect(JSON.stringify(buildFreshData())).toBe(JSON.stringify(data));
    const n = countFresh(data);
    expect(n.projects).toBe(5);
    expect(n.gallery).toBe(4);
    expect(n.blog).toBe(4);
    expect(n.testimonials).toBe(4);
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
    expect(data.gallery.some((g) => g.data.src === "")).toBe(true);
  });
  it("urutan pengalaman: SMK, Exorty, Igenia, Anagile, Freelance; Anagile masih membawa skill Maximo", () => {
    const co = data.experience.map((e) => String(e.data.company));
    expect(co[0]).toMatch(/WIKRAMA/);
    expect(co[3]).toMatch(/Anagile/);
    expect(co[4]).toBe("Freelance");
    expect((data.experience[3].data.skills as string[]).join()).toMatch(/Maximo/);
    expect(data.experience[3].data.current).toBe(true);
  });
  it("parsePeriod", () => {
    expect(parsePeriod("Januari 2025 - Juni 2025")).toEqual({ start: "Januari 2025", end: "Juni 2025", current: false });
    expect(parsePeriod("Oktober 2026 - Sekarang")).toEqual({ start: "Oktober 2026", end: "", current: true });
  });
});
