import { expect, test, type Page } from "@playwright/test";

// Uji Fase 12 (baca-saja; tidak login, tidak menulis ke Firestore): preloader dengan progres nyata,
// transisi halaman multi-panel, dan parallax berlapis.

test.describe.configure({ timeout: 120_000 });

function watch(page: Page) {
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type()) && !/Failed to load resource|Report Only|downloadable font/.test(m.text())) errs.push(`${m.type()}: ${m.text().slice(0, 200)}`);
  });
  return errs;
}

test.describe("preloader (progres nyata)", () => {
  test("angka naik monoton, 100 hanya di akhir, minimum 1,4 dtk, lalu panel membuka dan overlay hilang", async ({ page }) => {
    const errs = watch(page);
    await page.addInitScript(() => {
      const w = window as unknown as { __pl: [number, number, string | null | undefined][]; __t0: number };
      w.__pl = [];
      w.__t0 = performance.now();
      const loop = () => {
        const n = document.querySelector(".km-pl-num")?.textContent;
        const open = document.querySelector(".km-preloader")?.getAttribute("data-open");
        if (n) w.__pl.push([Math.round(performance.now() - w.__t0), parseInt(n, 10), open]);
        if (performance.now() - w.__t0 < 6000) requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
    await page.goto("/", { waitUntil: "commit" });
    await expect(page.locator("html")).not.toHaveAttribute("data-preload", "1", { timeout: 9000 });
    const log = await page.evaluate(() => (window as unknown as { __pl: [number, number, string | null][] }).__pl);
    expect(log.length).toBeGreaterThan(20);
    for (let i = 1; i < log.length; i++) expect(log[i][1], `mundur di ${log[i][0]}ms`).toBeGreaterThanOrEqual(log[i - 1][1]);
    expect(log[0][1]).toBeLessThan(50);
    const first100 = log.find((r) => r[1] >= 100);
    expect(first100, "tidak pernah mencapai 100").toBeTruthy();
    expect(first100![0]).toBeGreaterThanOrEqual(1300); // minimum 1,4 dtk
    expect(first100![0]).toBeLessThanOrEqual(4600); // batas maksimum 4 dtk (+ toleransi)
    expect(log.filter((r) => r[2] === "true").every((r) => r[1] >= 100)).toBe(true); // panel membuka hanya setelah 100
    await expect(page.locator(".km-preloader")).toBeHidden();
    expect(errs).toEqual([]);
  });

  test("a11y: role status, aria-live polite, hanya milestone 0/50/100 yang diumumkan", async ({ page }) => {
    await page.goto("/", { waitUntil: "commit" });
    const box = page.locator(".km-preloader");
    await expect(box).toHaveAttribute("role", "status");
    await expect(box).toHaveAttribute("aria-live", "polite");
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const t = await page.locator(".km-preloader .sr-only").first().textContent({ timeout: 1000 }).catch(() => null);
      if (t) seen.add(t);
      if (await page.evaluate(() => !document.documentElement.dataset.preload)) break;
      await page.waitForTimeout(100);
    }
    for (const t of seen) expect(["Memuat 0%", "Memuat 50%", "Memuat 100%"]).toContain(t);
  });

  test("tidak tampil lagi pada kunjungan kedua dalam sesi", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveAttribute("data-preload", "1", { timeout: 9000 });
    await page.reload({ waitUntil: "commit" });
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => document.documentElement.dataset.preload)).toBeUndefined();
    await expect(page.locator(".km-preloader")).toBeHidden();
  });

  test("dibuka langsung ke /projects: dilewati, dan tidak muncul saat pindah ke beranda", async ({ page }) => {
    await page.goto("/projects");
    expect(await page.evaluate(() => document.documentElement.dataset.preload)).toBeUndefined();
    await expect(page.locator(".km-preloader")).toBeHidden();
    await page.goto("/");
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.documentElement.dataset.preload)).toBeUndefined();
  });

  test("/login tidak terkena preloader", async ({ page }) => {
    await page.goto("/login");
    expect(await page.evaluate(() => document.documentElement.dataset.preload)).toBeUndefined();
  });

  test("JS gagal dimuat: overlay hilang sendiri lewat fallback CSS dan konten terlihat", async ({ page }) => {
    await page.route("**/_next/static/**/*.js", (r) => r.abort());
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-preload", "1");
    await expect(page.locator(".km-preloader")).toBeHidden({ timeout: 8000 });
    await expect(page.locator("main h1, h1").first()).toBeAttached();
    // keadaan awal hero dilepas failsafe (tidak menyisakan konten tersembunyi permanen)
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.querySelector('[data-m-in="copy"]')!).opacity), { timeout: 8000 }).toBe("1");
  });

  test("JS dimatikan sepenuhnya: tidak ada overlay", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page.locator(".km-preloader")).toBeHidden();
    await expect(page.locator("h1").first()).toBeAttached();
    await ctx.close();
  });

  test("reduced-motion: preloader dilewati", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.dataset.preload)).toBeUndefined();
    await expect(page.locator(".km-preloader")).toBeHidden();
    await ctx.close();
  });
});

/** Mulai pencatat overlay transisi sejak klik pertama. */
async function trackTransition(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __pt: [number, string, string, string | null | undefined][]; __c: number };
    w.__pt = [];
    const el = document.querySelector(".km-pt")!;
    const loop = () => {
      w.__pt.push([Math.round(performance.now() - w.__c), getComputedStyle(el).visibility, location.pathname, document.querySelector(".km-pt-title")?.textContent]);
      if (performance.now() - w.__c < 4000) requestAnimationFrame(loop);
    };
    document.addEventListener(
      "click",
      () => {
        w.__c = performance.now();
        requestAnimationFrame(loop);
      },
      true,
    );
  });
}
const ptLog = (page: Page) => page.evaluate(() => (window as unknown as { __pt: [number, string, string, string | null][] }).__pt);

async function ready(page: Page, path = "/") {
  await page.addInitScript(() => sessionStorage.setItem("km-pre", "1"));
  await page.goto(path);
  await page.waitForTimeout(2500); // efek akhir (LateEffects) dimuat saat idle/interaksi
  await page.mouse.move(300, 300);
  await page.waitForTimeout(1200);
}

test.describe("transisi halaman besar", () => {
  test("teks tujuan muncul, total di bawah batas, fokus pindah ke h1, tanpa error", async ({ page }) => {
    const errs = watch(page);
    await ready(page);
    await trackTransition(page);
    const link = page.locator('a[href^="/projects/"]').first();
    await link.scrollIntoViewIfNeeded();
    await link.click({ noWaitAfter: true });
    await expect(page).toHaveURL(/\/projects\/.+/, { timeout: 8000 });
    await page.waitForTimeout(1800);
    const log = await ptLog(page);
    const vis = log.filter((r) => r[1] === "visible");
    expect(vis.length).toBeGreaterThan(10);
    const shownTitle = vis.map((r) => r[3]).find((t) => t && t.length > 1);
    expect(shownTitle).toBeTruthy();
    expect(shownTitle).toBe(shownTitle!.toUpperCase());
    const total = vis.at(-1)![0] - vis[0][0];
    console.log(`transisi: total terlihat ${total} ms, judul "${shownTitle}"`);
    expect(total).toBeLessThanOrEqual(1250); // target 1,0 dtk + toleransi mesin uji
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("H1");
    await expect(page.locator(".km-pt")).toBeHidden();
    expect(errs).toEqual([]);
  });

  test("tautan ke halaman daftar menampilkan nama bagian (PROYEK)", async ({ page }) => {
    await ready(page);
    await trackTransition(page);
    const link = page.locator('a[href="/projects"]').first();
    await link.scrollIntoViewIfNeeded();
    await link.click({ noWaitAfter: true });
    await expect(page).toHaveURL(/\/projects$/, { timeout: 8000 });
    const log = await ptLog(page);
    expect(log.some((r) => r[3] === "PROYEK")).toBe(true);
  });

  test("anchor di halaman yang sama tidak memicu transisi", async ({ page }) => {
    await ready(page);
    await trackTransition(page);
    await page.locator('a[href="#kontak"], a[href="/#kontak"]').first().click({ noWaitAfter: true });
    await page.waitForTimeout(900);
    const log = await ptLog(page);
    expect(log.filter((r) => r[1] === "visible")).toHaveLength(0);
  });

  test("tombol back/forward: kembali dengan benar, overlay hilang", async ({ page }) => {
    const errs = watch(page);
    await ready(page);
    const link = page.locator('a[href^="/projects/"]').first();
    await link.scrollIntoViewIfNeeded();
    await link.click();
    await expect(page).toHaveURL(/\/projects\/.+/, { timeout: 8000 });
    await page.waitForTimeout(1600);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/, { timeout: 8000 });
    await expect(page.locator(".km-pt")).toBeHidden({ timeout: 4000 });
    await page.goForward();
    await expect(page).toHaveURL(/\/projects\/.+/, { timeout: 8000 });
    await expect(page.locator(".km-pt")).toBeHidden({ timeout: 4000 });
    expect(errs).toEqual([]);
  });

  test("klik ganda cepat tidak merusak state", async ({ page }) => {
    const errs = watch(page);
    await ready(page);
    const link = page.locator('a[href^="/projects/"]').first();
    await link.scrollIntoViewIfNeeded();
    await link.dblclick({ noWaitAfter: true });
    await expect(page).toHaveURL(/\/projects\/.+/, { timeout: 8000 });
    await expect(page.locator(".km-pt")).toBeHidden({ timeout: 5000 });
    expect(await page.evaluate(() => history.length)).toBeLessThanOrEqual(3);
    expect(errs).toEqual([]);
  });

  test("reduced-motion: fade singkat tanpa teks besar", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await ready(page);
    await trackTransition(page);
    const link = page.locator('a[href^="/projects/"]').first();
    await link.scrollIntoViewIfNeeded();
    await link.click({ noWaitAfter: true });
    await expect(page).toHaveURL(/\/projects\/.+/, { timeout: 8000 });
    await page.waitForTimeout(900);
    const log = await ptLog(page);
    expect(log.some((r) => r[1] === "visible")).toBe(true);
    await expect(page.locator(".km-pt-stage")).toBeHidden();
    await expect(page.locator(".km-pt")).toBeHidden();
    await ctx.close();
  });

  test("/admin dan /login tidak memakai transisi", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator(".km-pt")).toHaveCount(0);
  });
});

test.describe("parallax berlapis", () => {
  const yOf = async (page: Page, sel: string) => page.evaluate((s) => document.querySelector(s)!.getBoundingClientRect().top + scrollY, sel);

  test("desktop 1440: lapisan hero terpisah saat scroll (jarak KHOYUM-MASALIK dan teks kiri/kanan berubah)", async ({ page }) => {
    const errs = watch(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await ready(page);
    const gap0 = (await yOf(page, '[data-m-layer="front"]')) - (await yOf(page, '[data-m-layer="back"]'));
    const lx0 = await page.evaluate(() => document.querySelector('[data-m-in="copy"]')!.getBoundingClientRect().left);
    await page.evaluate(() => window.scrollTo(0, 450));
    await page.waitForTimeout(1500);
    const gap1 = (await yOf(page, '[data-m-layer="front"]')) - (await yOf(page, '[data-m-layer="back"]'));
    const lx1 = await page.evaluate(() => document.querySelector('[data-m-in="copy"]')!.getBoundingClientRect().left);
    expect(gap1 - gap0).toBeGreaterThan(40); // KHOYUM naik, MASALIK turun → terpisah
    expect(lx1).toBeLessThan(lx0 - 20); // blok kiri bergeser ke kiri
    expect(await page.locator("[data-layer]").count()).toBeGreaterThan(25);
    // lapisan dekoratif murni (tanpa teks/gambar/tautan): aria-hidden dan tidak menangkap pointer
    const bad = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("[data-layer]")].filter((e) => !e.textContent?.trim() && !e.querySelector("img, svg, a, button, input") && (e.getAttribute("aria-hidden") !== "true" || getComputedStyle(e).pointerEvents !== "none")).length,
    );
    expect(bad).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errs).toEqual([]);
  });

  for (const [w, h] of [[390, 844], [768, 1024], [1920, 1080]] as const) {
    test(`tanpa scroll horizontal dan tanpa error di ${w}px`, async ({ page }) => {
      const errs = watch(page);
      await page.setViewportSize({ width: w, height: h });
      await ready(page);
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < total; y += Math.round(h * 0.7)) {
        await page.evaluate((v) => window.scrollTo(0, v), y);
        await page.waitForTimeout(90);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      expect(errs).toEqual([]);
    });
  }

  test("HP 390: hanya sumbu y, tanpa rotasi/skala (mesin ringan)", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await ready(page);
    await page.evaluate(() => window.scrollTo(0, 500));
    await page.waitForTimeout(800);
    const tf = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-layer]")].map((e) => e.style.transform).filter(Boolean));
    expect(tf.length).toBeGreaterThan(0);
    for (const t of tf) expect(t).toMatch(/^translate3d\(0(px)?, -?[\d.]+px, 0(px)?\)$/);
    await ctx.close();
  });

  test("reduced-motion: semua lapisan diam di tempatnya dan konten terlihat", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(700);
    const moved = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-layer]")].filter((e) => getComputedStyle(e).transform !== "none").length);
    expect(moved).toBe(0);
    await expect(page.locator('[data-m-in="copy"]').first()).toBeVisible();
    await ctx.close();
  });
});
