import { describe, expect, it } from "vitest";
import { SECTION_IDS, activeSections, listPageEnabled, menuItems, navLinks, resolveSections, toSectionsDoc } from "@/lib/sections";

describe("resolveSections", () => {
  it("dokumen hilang/kosong = semua aktif, urutan default", () => {
    for (const d of [undefined, null, {}, { items: [] }, { items: "x" as never }]) {
      const r = resolveSections(d);
      expect(r.map((s) => s.id)).toEqual(SECTION_IDS);
      expect(r.every((s) => s.enabled)).toBe(true);
    }
  });
  it("mengikuti urutan & status; id tak dikenal dibuang; yang kurang ditambah di akhir (sebelum kontak)", () => {
    const r = resolveSections({
      items: [{ id: "tulisan" }, { id: "xyz" }, { id: "karya", enabled: false }, { id: "tentang", label: " Profil " }, { id: "tulisan" }],
    });
    const ids = r.map((s) => s.id);
    expect(ids[0]).toBe("beranda");
    expect(ids[ids.length - 1]).toBe("kontak");
    expect(ids.slice(1, 4)).toEqual(["tulisan", "karya", "tentang"]);
    expect(ids).not.toContain("xyz");
    expect(new Set(ids).size).toBe(SECTION_IDS.length);
    expect(r.find((s) => s.id === "karya")!.enabled).toBe(false);
    expect(r.find((s) => s.id === "tentang")!.menuLabel).toBe("Profil");
  });
  it("Hero dan Kontak terkunci: selalu aktif, posisi tetap", () => {
    const r = resolveSections({ items: [{ id: "kontak", enabled: false }, { id: "karya" }, { id: "beranda", enabled: false }] });
    expect(r[0].id).toBe("beranda");
    expect(r[r.length - 1].id).toBe("kontak");
    expect(r[0].enabled && r[r.length - 1].enabled).toBe(true);
  });
  it("menuItems & activeSections hanya yang aktif; menu tanpa hero", () => {
    const doc = { items: [{ id: "layanan", enabled: false }, { id: "galeri", enabled: false }] };
    expect(activeSections(doc).map((s) => s.id)).not.toContain("layanan");
    const m = menuItems(doc).map((i) => i.id);
    expect(m).not.toContain("beranda");
    expect(m).not.toContain("galeri");
    expect(m).toContain("kontak");
  });
  it("navLinks maks 4, utamakan tentang/karya/pengalaman/kontak, isi pengganti bila dimatikan", () => {
    expect(navLinks().map((i) => i.id)).toEqual(["tentang", "karya", "pengalaman", "kontak"]);
    const n = navLinks({ items: [{ id: "karya", enabled: false }] }).map((i) => i.id);
    expect(n).toHaveLength(4);
    expect(n).not.toContain("karya");
    expect(navLinks({ items: SECTION_IDS.map((id) => ({ id, enabled: false })) }).map((i) => i.id)).toEqual(["kontak"]);
  });
  it("listPageEnabled default aktif", () => {
    expect(listPageEnabled(null, "blog")).toBe(true);
    expect(listPageEnabled({ listPages: { blog: false } }, "blog")).toBe(false);
    expect(listPageEnabled({ listPages: { blog: false } }, "projects")).toBe(true);
  });
  it("toSectionsDoc membulat-balik (round trip) dan mengunci hero/kontak", () => {
    const rows = resolveSections().map((s) => ({ id: s.id, enabled: s.id === "karya" ? false : s.id !== "kontak" ? true : false, label: s.menuLabel }));
    const doc = toSectionsDoc(rows, { projects: false, blog: true, gallery: true });
    expect(doc.items!.find((i) => i.id === "kontak")!.enabled).toBe(true);
    expect(resolveSections(doc).find((s) => s.id === "karya")!.enabled).toBe(false);
    expect(listPageEnabled(doc, "projects")).toBe(false);
  });
});

import { isAllowedAdmin, parseAdminEmails } from "@/lib/admin-allow";
describe("admin allow-list (fail-closed)", () => {
  it("daftar kosong menolak semua", () => {
    expect(isAllowedAdmin(parseAdminEmails(undefined), "a@b.c")).toBe(false);
    expect(isAllowedAdmin(parseAdminEmails(" , "), "a@b.c")).toBe(false);
  });
  it("hanya email dalam daftar (tidak peka huruf besar/kecil)", () => {
    const l = parseAdminEmails("A@b.c, d@e.f");
    expect(isAllowedAdmin(l, "a@B.c")).toBe(true);
    expect(isAllowedAdmin(l, "x@y.z")).toBe(false);
    expect(isAllowedAdmin(l, undefined)).toBe(false);
  });
});
