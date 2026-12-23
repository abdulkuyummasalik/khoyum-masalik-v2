import { expect, test } from "@playwright/test";

// Skenario "empty": Firestore tiruan tanpa dokumen apa pun. Situs publik harus tetap tampil utuh.
test.describe("data kosong", () => {
  for (const path of ["/", "/projects", "/blog", "/gallery", "/blog/feed.xml", "/sitemap.xml"]) {
    test(`${path} merespons tanpa error`, async ({ page }) => {
      const errs: string[] = [];
      page.on("pageerror", (e) => errs.push(e.message));
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      expect(errs).toEqual([]);
    });
  }
  test("beranda: semua section bawaan tetap ada, section tanpa data tersembunyi, tanpa error", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveCount(1);
    const ids = await page.locator("section[id], footer[id]").evaluateAll((els) => els.map((e) => e.id));
    for (const id of ["beranda", "tentang", "keahlian", "karya", "pengalaman", "layanan", "kontak"]) expect(ids).toContain(id);
    for (const id of ["galeri", "testimoni", "tulisan"]) expect(ids).not.toContain(id);
  });
});
