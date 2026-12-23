import { describe, expect, it } from "vitest";
import { parseArticle, splitInline } from "@/lib/article";

describe("parseArticle", () => {
  it("data kosong tidak error", () => {
    expect(parseArticle(undefined)).toEqual([]);
    expect(parseArticle([])).toEqual([]);
    expect(parseArticle("")).toEqual([]);
  });
  it("paragraf pertama menjadi lead dan heading mendapat id unik", () => {
    const b = parseArticle(["Pembuka.", "## Bagian", "Isi.", "## Bagian"]);
    expect(b[0]).toMatchObject({ t: "p", lead: true });
    const ids = b.filter((x) => x.t === "h2").map((x) => (x as { id: string }).id);
    expect(ids).toEqual(["bagian", "bagian-2"]);
  });
  it("mengenali kutipan, daftar bernomor, daftar poin, dan blok kode", () => {
    const b = parseArticle("> kutipan\n> lanjut\n\n- a\n- b\n\n1. satu\n2. dua\n\n```\nconst x = 1;\n```");
    expect(b.map((x) => x.t)).toEqual(["quote", "list", "list", "code"]);
    expect(b[0]).toMatchObject({ text: "kutipan lanjut" });
    expect(b[1]).toMatchObject({ ordered: false, items: ["a", "b"] });
    expect(b[2]).toMatchObject({ ordered: true, items: ["satu", "dua"] });
    expect(b[3]).toMatchObject({ text: "const x = 1;" });
  });
  it("HTML mentah tetap menjadi teks biasa (tidak diinterpretasi)", () => {
    const b = parseArticle("<script>alert(1)</script>");
    expect(b).toEqual([{ t: "p", text: "<script>alert(1)</script>", lead: true }]);
  });
  it("blok kode tanpa penutup tidak membuat loop tak hingga", () => {
    expect(parseArticle("```\nkode tanpa akhir").at(-1)).toMatchObject({ t: "code" });
  });
  it("elemen non-string pada array diabaikan", () => {
    expect(parseArticle(["a", null as unknown as string, "b"]).map((x) => x.t)).toEqual(["p", "p"]);
  });
});

describe("splitInline", () => {
  it("memisahkan teks biasa, tebal, dan kode", () => {
    expect(splitInline("a **b** c `d` e")).toEqual([
      { t: "text", v: "a " }, { t: "b", v: "b" }, { t: "text", v: " c " }, { t: "code", v: "d" }, { t: "text", v: " e" },
    ]);
  });
  it("teks tanpa penanda dan HTML mentah tetap teks", () => {
    expect(splitInline("<b>x</b>")).toEqual([{ t: "text", v: "<b>x</b>" }]);
    expect(splitInline("")).toEqual([]);
  });
});
