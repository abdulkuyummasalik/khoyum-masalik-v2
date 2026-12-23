import { describe, expect, it } from "vitest";
import { cleanValues, cleanUrl, initialValues, isDirty, isSlug, move, nextOrder, paletteSwatches, renumber, validate } from "@/admin/lib/form";
import { COLLECTIONS } from "@/admin/lib/schema";
import { validateImageFile } from "@/admin/lib/upload";
import { fromIdDate, parseIdDate, toIdDate } from "@/lib/id-date";
import { groupSkills } from "@/lib/skills";

const P = COLLECTIONS.projects;

describe("admin form", () => {
  it("nilai awal: published true bila data lama tanpa field itu", () => {
    expect(initialValues(P).published).toBe(true);
    expect(initialValues(P, { title: "A" }).published).toBe(true);
    expect(initialValues(P, { title: "A", published: false }).published).toBe(false);
  });
  it("bersihkan: trim, '#'→'', batasi panjang, buang kosong, maks 3 hasil", () => {
    const c = cleanValues(P, {
      title: "  Halo  ", slug: " halo ", liveUrl: "#", repoUrl: " https://x.id ", description: "x".repeat(900),
      tags: [" Go ", "Go", "", "React"], roles: ["a", " ", "b"], order: "3",
      results: [{ n: "1", l: "a" }, { n: "", l: "" }, { n: "2", l: "b" }, { n: "3", l: "c" }, { n: "4", l: "d" }],
    });
    expect(c.title).toBe("Halo");
    expect(c.liveUrl).toBe("");
    expect(c.repoUrl).toBe("https://x.id");
    expect((c.description as string).length).toBe(300);
    expect(c.tags).toEqual(["Go", "React"]);
    expect(c.roles).toEqual(["a", "b"]);
    expect(c.results).toHaveLength(3);
    expect(c.order).toBe(3);
    expect(cleanUrl("#")).toBe("");
  });
  it("order kosong tidak ikut disimpan (tidak menimpa)", () => {
    expect("order" in cleanValues(P, { title: "x", order: "" })).toBe(false);
  });
  it("validasi: wajib, URL, slug format & unik, hasil lengkap", () => {
    const rows = [{ id: "1", slug: "ada" }];
    const bad = validate(P, cleanValues(P, { title: "", slug: "Salah Slug", liveUrl: "ftp://x", results: [{ n: "1", l: "" }] }), { rows });
    expect(bad.title).toMatch(/wajib/);
    expect(bad.slug).toMatch(/Slug hanya/);
    expect(bad.liveUrl).toMatch(/http/);
    expect(bad.results).toMatch(/lengkap/);
    expect(validate(P, cleanValues(P, { title: "A", slug: "ada" }), { rows }).slug).toMatch(/dipakai/);
    expect(validate(P, cleanValues(P, { title: "A", slug: "ada" }), { rows, selfId: "1" }).slug).toBeUndefined();
    expect(validate(P, cleanValues(P, { title: "A", slug: "baru" }), { rows })).toEqual({});
    expect(isSlug("a-b-1")).toBe(true);
    expect(isSlug("-a")).toBe(false);
  });
  it("pengalaman menyusun period dari start/end/current", () => {
    const E = COLLECTIONS.experience;
    expect(cleanValues(E, { company: "X", role: "Y", start: "Januari 2025", end: "Juni 2025" }).period).toBe("Januari 2025 - Juni 2025");
    const cur = cleanValues(E, { company: "X", role: "Y", start: "Oktober 2026", end: "abaikan", current: true });
    expect(cur.period).toBe("Oktober 2026 - Sekarang");
    expect(cur.end).toBe("");
    expect(validate(E, cleanValues(E, { company: "X", role: "Y" }), { rows: [] }).start).toMatch(/wajib/);
  });
  it("sertifikat: tahun 4 digit; testimoni: sorotan harus ada di kutipan", () => {
    expect(validate(COLLECTIONS.certificates, cleanValues(COLLECTIONS.certificates, { nama: "A", tanggal_didapatkan: "24" }), { rows: [] }).tanggal_didapatkan).toBeTruthy();
    const T = COLLECTIONS.testimonials;
    expect(validate(T, cleanValues(T, { name: "A", quote: "Kerja bagus sekali", highlight: "bagus" }), { rows: [] })).toEqual({});
    expect(validate(T, cleanValues(T, { name: "A", quote: "Kerja bagus", highlight: "buruk" }), { rows: [] }).highlight).toBeTruthy();
  });
  it("blog: waktu baca otomatis bila kosong", () => {
    const B = COLLECTIONS.blog;
    expect(cleanValues(B, { title: "t", slug: "t", content: "kata ".repeat(450) }).readTime).toBe("2 min read");
    expect(cleanValues(B, { title: "t", slug: "t", content: "x", readTime: "9 min read" }).readTime).toBe("9 min read");
  });
  it("dirty, swatch palet, urutan", () => {
    expect(isDirty({ a: 1 }, { a: 1 })).toBe(false);
    expect(isDirty({ a: 1 }, { a: 2 })).toBe(true);
    expect(paletteSwatches("#0D0D0E, #ff5a1f dan #FFF; #0d0d0e")).toEqual(["#0d0d0e", "#ff5a1f", "#fff"]);
    expect(move([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
    expect(move([1, 2, 3], 0, 1)).toEqual([2, 1, 3]);
    expect(renumber(["a", "b", "c"], { a: 1, b: 3, c: 2 })).toEqual([{ id: "b", order: 2 }, { id: "c", order: 3 }]);
    expect(nextOrder([{ order: 2 }, {}, { order: 5 }])).toBe(6);
    expect(nextOrder([])).toBe(1);
  });
  it("upload: batas tipe & ukuran", () => {
    expect(validateImageFile({ type: "image/png", size: 1000 })).toBeNull();
    expect(validateImageFile({ type: "application/pdf", size: 1000 })).toMatch(/Format/);
    expect(validateImageFile({ type: "image/png", size: 6 * 1024 * 1024 })).toMatch(/maksimal/);
  });
});

describe("tanggal & skills", () => {
  it("tanggal Indonesia ↔ ISO", () => {
    expect(toIdDate("2026-02-14")).toBe("14 Feb 2026");
    expect(fromIdDate("14 Feb 2026")).toBe("2026-02-14");
    expect(fromIdDate("Feb 2026")).toBe("2026-02-01");
    expect(parseIdDate("Des 2025")).toBeGreaterThan(parseIdDate("Nov 2025"));
    expect(toIdDate("bukan")).toBe("");
    expect(fromIdDate("")).toBe("");
  });
  it("groupSkills: kelompok per kategori, urut, hanya terbit; kosong aman", () => {
    const g = groupSkills([
      { id: "1", name: "Go", category: "Backend", order: 2 },
      { id: "2", name: "React", category: "Frontend", order: 1 },
      { id: "3", name: "Vue", category: "Frontend", order: 3, published: false },
      { id: "4", name: "Echo", category: "Backend", order: 4 },
      { id: "5", category: "Backend" },
    ]);
    expect(g.skillGroups).toEqual([{ title: "Frontend", items: ["React"] }, { title: "Backend", items: ["Go", "Echo"] }]);
    expect(g.skills?.map((s) => s.title)).toEqual(["React", "Go", "Echo"]);
    expect(groupSkills([])).toEqual({ skills: [], skillGroups: [] });
  });
});

import { normalizeWhatsapp, parseCv, splitHeadline, whatsappToInput } from "@/admin/lib/profile";
import { chunk, runReset } from "@/admin/lib/reset";
import { buildFreshData } from "@/lib/fresh-data";
import { MAX_BATCH, rowOf, type AdminData, type Op } from "@/admin/lib/adapter";

describe("profil", () => {
  it("whatsapp", () => {
    expect(normalizeWhatsapp("0822-4610-8750")).toBe("https://wa.me/6282246108750");
    expect(normalizeWhatsapp("+62 822 4610 8750")).toBe("https://wa.me/6282246108750");
    expect(normalizeWhatsapp("https://wa.me/62812?text=x")).toBe("https://wa.me/62812?text=x");
    expect(normalizeWhatsapp("12")).toBe("");
    expect(normalizeWhatsapp("")).toBe("");
    expect(whatsappToInput("https://wa.me/6282246108750?text=Halo")).toBe("6282246108750");
  });
  it("cv", () => {
    expect(parseCv("https://drive.google.com/file/d/1CGPTaiaD5y3ZHa7e4zaVy7-3jkgxHIXp/view")).toEqual({ googleDriveId: "1CGPTaiaD5y3ZHa7e4zaVy7-3jkgxHIXp", cvUrl: "" });
    expect(parseCv("1CGPTaiaD5y3ZHa7e4zaVy7-3jkgxHIXp").googleDriveId).toHaveLength(33);
    expect(parseCv("https://contoh.id/cv.pdf")).toEqual({ googleDriveId: "", cvUrl: "https://contoh.id/cv.pdf" });
    expect(parseCv("  ")).toEqual({ googleDriveId: "", cvUrl: "" });
    expect(parseCv("a b")).toEqual({ googleDriveId: "", cvUrl: "" });
  });
  it("headline penanda", () => {
    expect(splitHeadline("Saya *Software Engineer* andal")).toEqual({ before: "Saya ", em: "Software Engineer", after: " andal" });
    expect(splitHeadline("tanpa penanda")).toBeNull();
  });
});

/** Adapter tiruan berstatus: hapus/tulis memengaruhi list(). `ghost` = ID yang tidak pernah bisa dihapus. */
function fakeAdapter(existing: Record<string, string[]>, failOn?: string, ghost?: string) {
  const batches: Op[][] = [];
  const store = new Map<string, Set<string>>(Object.entries(existing).map(([c, ids]) => [c, new Set(ids)]));
  const data = {
    list: async (c: string) => [...(store.get(c) ?? [])].map((id) => ({ id })),
    commit: async (ops: Op[]) => {
      if (ops.length > MAX_BATCH) throw new Error("terlalu besar");
      if (failOn && ops.some((o) => o.path.startsWith(`${failOn}/`))) throw Object.assign(new Error("x"), { code: "permission-denied" });
      batches.push(ops);
      for (const o of ops) {
        const [c, id] = o.path.split("/");
        if (!store.has(c)) store.set(c, new Set());
        if (o.type === "delete") { if (id !== ghost) store.get(c)!.delete(id); } else store.get(c)!.add(id);
      }
    },
  } as unknown as AdminData;
  return { data, batches };
}

describe("reset data (adapter tiruan, tanpa Firestore)", () => {
  it("chunk ≤ 400", () => {
    expect(chunk(Array.from({ length: 900 }, (_, i) => i)).map((c) => c.length)).toEqual([400, 400, 100]);
    expect(chunk([])).toEqual([]);
  });
  it("hapus semua lalu tulis ulang, batch ≤ 400, jumlah sesuai", async () => {
    const fresh = buildFreshData();
    const existing = { projects: Array.from({ length: 950 }, (_, i) => `x${i}`), skills: ["skill-lama"] };
    const { data, batches } = fakeAdapter(existing);
    const events: string[] = [];
    const res = await runReset(data, ["projects", "skills"], existing, (p) => events.push(`${p.collection}:${p.status}`), fresh);
    expect(batches.every((b) => b.length <= MAX_BATCH)).toBe(true);
    const deletes = batches.flat().filter((o) => o.type === "delete");
    const sets = batches.flat().filter((o) => o.type === "set");
    expect(deletes).toHaveLength(951);
    expect(sets).toHaveLength(fresh.projects.length + fresh.skills.length);
    // hapus selalu sebelum tulis, per koleksi
    const firstSet = batches.findIndex((b) => b[0].type === "set");
    expect(batches.slice(firstSet).some((b) => b[0].type === "delete" && b[0].path.startsWith("projects/"))).toBe(false);
    expect(res.map((r) => r.status)).toEqual(["done", "done"]);
    expect(res[0]).toMatchObject({ toDelete: 950, deleted: 950, toWrite: fresh.projects.length, written: fresh.projects.length });
    expect(events[0]).toBe("projects:running");
  });
  it("kegagalan satu koleksi dilaporkan dan tidak menghentikan yang lain", async () => {
    const { data } = fakeAdapter({}, "gallery");
    const res = await runReset(data, ["gallery", "blog"], {}, () => {});
    expect(res[0].status).toBe("error");
    expect(res[0].error).toMatch(/izin/);
    expect(res[1].status).toBe("done");
  });
  it("dokumen lama yang tidak ada di daftar dialog (usang) tetap dihapus", async () => {
    const { data, batches } = fakeAdapter({ experience: ["acak-1", "acak-2"] });
    const res = await runReset(data, ["experience"], {}, () => {}); // dialog menganggap koleksi kosong
    expect(res[0].status).toBe("done");
    expect(batches.flat().filter((o) => o.type === "delete").map((o) => o.path).sort()).toEqual(["experience/acak-1", "experience/acak-2"]);
    expect([...(await data.list("experience"))].every((r) => /^0\d-/.test(r.id))).toBe(true);
  });
  it("dokumen lama yang gagal dihapus membuat koleksi dilaporkan gagal, bukan berhasil", async () => {
    const { data } = fakeAdapter({ blog: ["lama-1"] }, undefined, "lama-1");
    const res = await runReset(data, ["blog"], { blog: ["lama-1"] }, () => {});
    expect(res[0].status).toBe("error");
    expect(res[0].error).toMatch(/1 dokumen lama/);
  });
  it("data lama dengan field `id` sendiri (angka) tidak menimpa ID dokumen; reset menghapus path yang benar", async () => {
    expect(rowOf("0BxFRFgU30o8lS1P8wJg", { id: 1, company: "x" })).toEqual({ id: "0BxFRFgU30o8lS1P8wJg", company: "x" });
    const store = new Map<string, Record<string, unknown>>([["0BxFRFgU30o8lS1P8wJg", { id: 1 }], ["acak-2", { id: 2 }]]);
    const deleted: string[] = [];
    const data = {
      list: async () => [...store].map(([id, d]) => rowOf(id, d)),
      commit: async (ops: Op[]) => {
        for (const o of ops) {
          const id = o.path.split("/")[1];
          if (o.type === "delete") { deleted.push(o.path); store.delete(id); } else store.set(id, o.data);
        }
      },
    } as unknown as AdminData;
    const res = await runReset(data, ["experience"], {}, () => {});
    expect(res[0].status).toBe("done");
    expect(deleted.sort()).toEqual(["experience/0BxFRFgU30o8lS1P8wJg", "experience/acak-2"]);
    expect([...store.keys()].every((k) => /^0\d-/.test(k))).toBe(true);
  });
  it("idempoten: dijalankan dua kali menulis dokumen yang sama", async () => {
    const a = fakeAdapter({});
    const b = fakeAdapter({});
    await runReset(a.data, ["blog"], {}, () => {});
    await runReset(b.data, ["blog"], {}, () => {});
    const paths = (x: typeof a) => x.batches.flat().map((o) => o.path);
    expect(paths(a)).toEqual(paths(b));
  });
});
