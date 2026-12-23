import { describe, expect, it } from "vitest";
import { isHttpUrl, readTimeId, rowTitle, slugify, truncate, yearOf } from "@/lib/format";

describe("format", () => {
  it("isHttpUrl hanya menerima http(s) nyata", () => {
    expect(isHttpUrl("https://contoh.id")).toBe(true);
    expect(isHttpUrl(" http://a.b ")).toBe(true);
    for (const v of ["#", "", undefined, "javascript:alert(1)", "/relatif", "data:text/html,x"]) expect(isHttpUrl(v)).toBe(false);
  });
  it("yearOf tahan input aneh", () => {
    expect(yearOf(undefined)).toBe("");
    expect(yearOf("")).toBe("");
    expect(yearOf("2025-03-01")).toBe("2025");
    expect(yearOf("bukan tanggal")).toBe("bukan tanggal");
  });
  it("rowTitle membuang keterangan panjang dalam kurung saja", () => {
    expect(rowTitle("SEHATI (Sehat dan Bergizi untuk semua)")).toBe("SEHATI");
    expect(rowTitle("App (v2)")).toBe("App (v2)");
  });
  it("readTimeId menerjemahkan 'min read'", () => {
    expect(readTimeId("5 min read")).toBe("5 menit baca");
    expect(readTimeId(undefined)).toBe("");
  });
  it("truncate memotong dengan elipsis", () => {
    expect(truncate("abc", 5)).toBe("abc");
    expect(truncate("abcdefghij", 5)).toBe("abcd…");
  });
  it("slugify menormalkan teks dan karakter khusus", () => {
    expect(slugify("Memahami CSS Grid & Flexbox!")).toBe("memahami-css-grid-flexbox");
    expect(slugify("  Café  Déjà-vu ")).toBe("cafe-deja-vu");
    expect(slugify("%%%")).toBe("");
  });
});
