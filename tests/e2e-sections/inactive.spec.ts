import { expect, test } from "@playwright/test";

// Data uji: lihat mock-firestore.mjs (skenario "inactive"). Semua tes baca-saja terhadap server tiruan.
test.describe("sinkronisasi settings/sections", () => {
  test("beranda mengikuti urutan & status; section mati tidak dirender", async ({ page }) => {
    const res = await page.goto("/");
    expect(res?.status()).toBe(200);
    const ids = await page.locator("section[id], footer[id]").evaluateAll((els) => els.map((e) => e.id));
    for (const gone of ["galeri", "testimoni", "sertifikat"]) expect(ids).not.toContain(gone);
    const idx = (id: string) => ids.indexOf(id);
    expect(ids[0]).toBe("beranda");
    expect(ids[ids.length - 1]).toBe("kontak");
    expect(idx("tentang")).toBeLessThan(idx("tulisan"));
    expect(idx("tulisan")).toBeLessThan(idx("karya"));
    expect(idx("karya")).toBeLessThan(idx("pengalaman"));
  });

  test("hero memakai penanda *kata* menjadi huruf miring", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#beranda em", { hasText: "Italik" })).toHaveCount(1);
    await expect(page.locator("#beranda")).not.toContainText("*");
  });

  test("proyek: draf disembunyikan, featured diurutkan menurut order, published hilang = tampil", async ({ page }) => {
    await page.goto("/");
    const karya = page.locator("#karya");
    await expect(karya).toContainText("Proyek Satu");
    await expect(karya).toContainText("Proyek Dua");
    await expect(karya).not.toContainText("Proyek Draf");
    await expect(karya).not.toContainText("Proyek Biasa"); // tidak featured, sudah ada yang featured
    const t = ((await karya.textContent()) ?? "").replace(/\s+/g, " ");
    expect(t.indexOf("Proyek Satu")).toBeLessThan(t.indexOf("Proyek Dua"));
  });

  test("tombol 'Lihat semua' hilang bila halaman daftar mati", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /lihat semua proyek/i })).toHaveCount(0);
    await expect(page.getByRole("link", { name: /lihat semua tulisan/i })).toHaveCount(1);
  });

  test("layanan: hanya satu yang disorot", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#layanan li a.bg-signal")).toHaveCount(1);
  });

  test("menu layar penuh memakai label & daftar section aktif", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /buka menu/i }).click();
    const menu = page.getByRole("navigation", { name: "Menu utama" });
    await expect(menu.getByRole("link", { name: /Jasa/ })).toHaveCount(1);
    await expect(menu.getByRole("link", { name: /Layanan/ })).toHaveCount(0);
    for (const gone of [/Galeri/, /Testimoni/, /Sertifikat/]) await expect(menu.getByRole("link", { name: gone })).toHaveCount(0);
    await expect(menu.getByRole("link", { name: /Kontak/ })).toHaveCount(1);
  });

  test("palet perintah: tanpa halaman yang dimatikan", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Tulisan & catatan");
    await expect(dialog).not.toContainText("Semua proyek");
    await expect(dialog).not.toContainText("Galeri visual");
    await expect(dialog).not.toContainText("Testimoni");
  });

  test("/projects dan /gallery 404, /blog tetap ada; sitemap mengikuti", async ({ page, request }) => {
    expect((await page.goto("/projects"))?.status()).toBe(404);
    expect((await page.goto("/gallery"))?.status()).toBe(404);
    expect((await page.goto("/blog"))?.status()).toBe(200);
    await expect(page.locator("body")).toContainText("Catatan Satu");
    await expect(page.locator("body")).not.toContainText("Catatan Draf");
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).not.toMatch(/<loc>[^<]*\/projects<\/loc>/);
    expect(xml).not.toMatch(/<loc>[^<]*\/gallery<\/loc>/);
    expect(xml).toMatch(/<loc>[^<]*\/blog<\/loc>/);
    expect(xml).toContain("/blog/catatan-satu");
    expect(xml).not.toContain("catatan-draf");
    expect(xml).not.toContain("proyek-draf");
  });

  test("/admin tanpa login diarahkan ke /login (data tools mati di build ini)", async ({ page }) => {
    await page.goto("/admin/data");
    await page.waitForURL(/\/login\?next=%2Fadmin%2Fdata/, { timeout: 15_000 });
  });
});
