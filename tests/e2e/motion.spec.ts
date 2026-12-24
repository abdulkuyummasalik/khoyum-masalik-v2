import { expect, test, type Page } from "@playwright/test";

// Uji gerak (Fase 11), baca-saja: tidak login dan tidak menulis ke Firestore.
// Fokus: konten tidak pernah tersembunyi permanen, tidak ada error konsol, tidak ada scroll horizontal,
// reduced-motion = statis penuh, back dan anchor tetap benar.

test.describe.configure({ timeout: 120_000 });

function watch(page: Page) {
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type()) && !/Failed to load resource|Report Only|downloadable font/.test(m.text())) errs.push(`${m.type()}: ${m.text().slice(0, 200)}`);
  });
  return errs;
}

/** Scroll bertahap sampai dasar (memicu semua ScrollTrigger), lalu tunggu animasi selesai. */
async function scrollThrough(page: Page) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const h = await page.evaluate(() => innerHeight);
  for (let y = 0; y < total; y += Math.round(h * 0.6)) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1500);
}

/** Elemen konten (bukan sr-only/aria-hidden) yang tampak tidak terlihat sama sekali (opacity ~0). */
const hiddenText = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    document.querySelectorAll<HTMLElement>("#konten *").forEach((el) => {
      if (el.closest("[aria-hidden='true'], .sr-only, dialog, [hidden], [class*='opacity-0']")) return; // opacity-0 = label hover/fokus yang memang tersembunyi
      if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())) return;
      const cs = getComputedStyle(el);
      let o = 1;
      for (let n: HTMLElement | null = el; n; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity);
      if (cs.visibility === "hidden" || o < 0.1) out.push(`${el.tagName.toLowerCase()}.${el.className.toString().slice(0, 40)}: ${el.textContent?.trim().slice(0, 30)}`);
    });
    return out;
  });

test.describe("reduced-motion: statis, semua konten terlihat", () => {
  test.use({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });

  test("beranda tanpa efek, tanpa elemen tersembunyi, tanpa error", async ({ page }) => {
    const errs = watch(page);
    await page.goto("/", { waitUntil: "load" });
    await page.waitForTimeout(1200);
    // Mesin gerak tidak dimuat: tidak ada elemen terikat, Lenis tidak aktif, preloader tidak tampil.
    expect(await page.locator("[data-mb]").count()).toBe(0);
    expect(await page.evaluate(() => document.documentElement.classList.contains("lenis"))).toBe(false);
    expect(await page.evaluate(() => document.documentElement.dataset.preload ?? null)).toBeNull();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    // Kartu layanan tidak menumpuk (grid biasa), tidak ada elemen sticky dari efek.
    const pos = await page.evaluate(() => (() => { const l = document.querySelector(".m-stack > li"); return l ? getComputedStyle(l).position : "static"; })());
    expect(pos).toBe("static");
    await scrollThrough(page);
    expect(await hiddenText(page)).toEqual([]);
    // Kata pernyataan penuh, garis timeline penuh, huruf nama tidak bergeser.
    const dim = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-w]")].filter((w) => parseFloat(getComputedStyle(w).opacity) < 1).length);
    expect(dim).toBe(0);
    const line = await page.evaluate(() => { const l = document.querySelector("[data-m-line]"); return l ? getComputedStyle(l).transform : "none"; });
    expect(line === "none" || line === "matrix(1, 0, 0, 1, 0, 0)").toBe(true);
    expect(errs).toEqual([]);
  });

  test("halaman proyek dan detail tanpa efek dan tanpa error", async ({ page }) => {
    const errs = watch(page);
    for (const p of ["/projects", "/blog", "/gallery"]) {
      await page.goto(p, { waitUntil: "load" });
      await scrollThrough(page);
      expect(await hiddenText(page), p).toEqual([]);
      expect(await page.locator("[data-mb]").count(), p).toBe(0);
    }
    expect(errs).toEqual([]);
  });
});

for (const vp of [
  { name: "desktop 1440", viewport: { width: 1440, height: 900 }, touch: false },
  { name: "tablet 768", viewport: { width: 768, height: 1024 }, touch: true },
  { name: "HP 390", viewport: { width: 390, height: 844 }, touch: true },
]) {
  test.describe(`gerak aktif — ${vp.name}`, () => {
    test.use({ viewport: vp.viewport, hasTouch: vp.touch, isMobile: vp.touch });

    test("tanpa error, tanpa scroll horizontal, konten akhirnya terlihat semua", async ({ page }) => {
      const errs = watch(page);
      await page.goto("/", { waitUntil: "load" });
      await page.waitForTimeout(3200); // preloader + koreografi hero
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "tanpa overflow-x di atas").toBe(true);
      await scrollThrough(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "tanpa overflow-x sesudah scroll").toBe(true);
      // Sesudah melewati semuanya: kata terisi, baris timeline menyala, item reveal terlihat.
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      await scrollThrough(page);
      expect(await hiddenText(page)).toEqual([]);
      const words = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-w]")].map((w) => parseFloat(getComputedStyle(w).opacity)));
      expect(words.length).toBeGreaterThan(3);
      expect(Math.min(...words)).toBeGreaterThan(0.95);
      const rows = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-m-row]")].map((r) => r.dataset.lit === "1"));
      expect(rows.every(Boolean)).toBe(true);
      // Mode lite (sentuh/sempit): tidak ada sticky-stack, tidak ada Lenis, tidak ada tilt.
      if (vp.touch) {
        expect(await page.evaluate(() => (() => { const l = document.querySelector(".m-stack > li"); return l ? getComputedStyle(l).position : "static"; })())).toBe("static");
        expect(await page.evaluate(() => document.documentElement.classList.contains("lenis"))).toBe(false);
      } else {
        expect(await page.evaluate(() => document.documentElement.classList.contains("lenis"))).toBe(true);
      }
      expect(errs).toEqual([]);
    });
  });
}

test.describe("navigasi: back dan anchor", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("anchor Kontak tiba di section yang benar, tombol back kembali ke beranda tanpa error", async ({ page }) => {
    const errs = watch(page);
    await page.goto("/", { waitUntil: "load" });
    await page.waitForTimeout(3000);
    await page.getByRole("link", { name: /kontak/i }).first().click();
    await page.waitForTimeout(2600);
    const { top, atBottom } = await page.evaluate(() => ({
      top: document.getElementById("kontak")!.getBoundingClientRect().top,
      atBottom: scrollY + innerHeight >= document.documentElement.scrollHeight - 2,
    }));
    // Mendarat tepat di bawah navbar (72 px); bila section terakhir lebih pendek dari layar, halaman berhenti di dasar.
    expect(top).toBeGreaterThan(-40);
    if (!atBottom) expect(top).toBeLessThan(140);

    await page.goto("/", { waitUntil: "load" });
    await page.waitForTimeout(800);
    await page.getByRole("link", { name: /lihat semua proyek/i }).first().scrollIntoViewIfNeeded();
    await page.getByRole("link", { name: /lihat semua proyek/i }).first().click();
    await expect(page).toHaveURL(/\/projects$/);
    await page.waitForTimeout(1200);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.waitForTimeout(1500);
    await expect(page.locator("h1")).toHaveCount(1);
    await scrollThrough(page);
    expect(await hiddenText(page)).toEqual([]);
    expect(errs).toEqual([]);
  });

  test("pindah halaman tidak menumpuk ScrollTrigger (efek lama dibersihkan)", async ({ page }) => {
    const errs = watch(page);
    await page.goto("/projects", { waitUntil: "load" });
    await page.waitForTimeout(1500);
    const bound1 = await page.locator("[data-mb]").count();
    // Navigasi klien ke detail lalu back: efek halaman lama dibersihkan, jumlah elemen terikat kembali sama (tanpa tumpukan).
    await page.locator('a[href^="/projects/"]').first().click();
    await expect(page).toHaveURL(/\/projects\/.+/);
    await page.waitForTimeout(1500);
    await page.goBack();
    await expect(page).toHaveURL(/\/projects$/);
    await page.waitForTimeout(1500);
    expect(await page.locator("[data-mb]").count()).toBe(bound1);
    expect(errs).toEqual([]);
  });
});
