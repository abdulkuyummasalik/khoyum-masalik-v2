import { describe, expect, it } from "vitest";
import { isPublished, orderOf, pickFeatured, publishedOnly, slugTaken, slugify, sortByOrder, uniqueSlug, visibleRows } from "@/lib/collections";

describe("published & order", () => {
  it("published hilang = true; hanya false yang disembunyikan", () => {
    expect(isPublished({})).toBe(true);
    expect(isPublished({ published: true })).toBe(true);
    expect(isPublished({ published: false })).toBe(false);
    expect(isPublished(null)).toBe(false);
    expect(publishedOnly([{ id: 1 }, { id: 2, published: false }, { id: 3, published: true }]).map((r) => r.id)).toEqual([1, 3]);
  });
  it("urut menurut order; tanpa order di belakang; orderId lama didukung", () => {
    const rows = [{ id: "c" }, { id: "b", order: 2 }, { id: "a", order: 1 }, { id: "d", orderId: 3 }];
    expect(sortByOrder(rows).map((r) => r.id)).toEqual(["a", "b", "d", "c"]);
    expect(orderOf({ order: 5 })).toBe(5);
    expect(orderOf({})).toBeNull();
  });
  it("tanpa order: createdAt terbaru dulu, stabil, tidak memutasi", () => {
    const rows = [{ id: "old", createdAt: 1 }, { id: "new", createdAt: 9 }];
    const copy = [...rows];
    expect(sortByOrder(rows).map((r) => r.id)).toEqual(["new", "old"]);
    expect(rows).toEqual(copy);
  });
  it("visibleRows menggabungkan filter + urut", () => {
    expect(visibleRows([{ id: 1, order: 2 }, { id: 2, order: 1, published: false }, { id: 3, order: 1 }]).map((r) => r.id)).toEqual([3, 1]);
  });
  it("pickFeatured: featured dulu (maks 6), jika kosong 6 pertama", () => {
    const rows = Array.from({ length: 9 }, (_, i) => ({ i, featured: i === 7 || i === 8 }));
    expect(pickFeatured(rows).map((r) => r.i)).toEqual([7, 8]);
    expect(pickFeatured(rows.map((r) => ({ ...r, featured: false }))).map((r) => r.i)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(pickFeatured([])).toEqual([]);
  });
});

describe("slug", () => {
  it("slugify", () => {
    expect(slugify("  Café Ñandú — Proyek #1! ")).toBe("cafe-nandu-proyek-1");
    expect(slugify("---")).toBe("");
  });
  it("uniqueSlug menambah akhiran bila bentrok", () => {
    expect(uniqueSlug("Halo Dunia", [])).toBe("halo-dunia");
    expect(uniqueSlug("Halo Dunia", ["halo-dunia"])).toBe("halo-dunia-2");
    expect(uniqueSlug("Halo Dunia", ["halo-dunia", "halo-dunia-2"])).toBe("halo-dunia-3");
    expect(uniqueSlug("", ["x"])).toBe("");
  });
  it("slugTaken mengabaikan entri sendiri", () => {
    const rows = [{ id: "1", slug: "a" }, { id: "2", slug: "b" }];
    expect(slugTaken("a", rows)).toBe(true);
    expect(slugTaken("a", rows, "1")).toBe(false);
    expect(slugTaken("z", rows)).toBe(false);
  });
});
