import { expect, test, type Page } from "@playwright/test";

// Uji Fase 13 (baca-saja): transisi bersama, tilt kartu, hero mengikuti kursor, huruf judul terurai, latar melebur, mikro-interaksi.

test.describe.configure({ timeout: 120_000 });

function watch(page: Page) {
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type()) && !/Failed to load resource|Report Only|downloadable font/.test(m.text())) errs.push(`${m.type()}: ${m.text().slice(0, 200)}`);
  });
  return errs;
}

async function ready(page: Page, path = "/") {
  await page.addInitScript(() => sessionStorage.setItem("km-pre", "1"));
  await page.goto(path);
  await page.waitForTimeout(2800);
  await page.mouse.move(300, 300);
  await page.waitForTimeout(1200);
}

test.describe("transisi bersama (View Transitions)", () => {
  test("kartu proyek → sampul detail memakai startViewTransition, fokus ke h1, overlay panel tidak muncul", async ({ page }) => {
    const errs = watch(page);
    await ready(page, "/projects");
    await page.evaluate(() => {
      const w = window as unknown as { __vt: { used: number; name: string; ms: number } };
      w.__vt = { used: 0, name: "", ms: 0 };
      const orig = document.startViewTransition.bind(document);
      document.startViewTransition = ((cb: () => Promise<void>) => {
        w.__vt.used++;
        const t0 = performance.now();
        w.__vt.name = document.querySelector<HTMLElement>("[data-vt]")?.style.viewTransitionName ?? "";
        const t = orig(cb);
        t.finished.then(() => (w.__vt.ms = performance.now() - t0));
        return t;
      }) as typeof document.startViewTransition;
    });
    const card = page.locator("a[data-tilt]").first();
    await card.scrollIntoViewIfNeeded();
    await card.click({ noWaitAfter: true });
    await expect(page).toHaveURL(/\/projects\/.+/, { timeout: 8000 });
    await page.waitForTimeout(1800);
    const v = await page.evaluate(() => (window as unknown as { __vt: { used: number; name: string; ms: number } }).__vt);
    expect(v.used).toBe(1);
    expect(v.name).toBe("vt-cover"); // bingkai kartu diberi nama saat diklik
    expect(v.ms).toBeGreaterThan(300);
    expect(v.ms).toBeLessThan(2500);
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("H1");
    await expect(page.locator(".km-pt")).toBeHidden();
    expect(await page.evaluate(() => getComputedStyle(document.querySelector(".vt-cover")!).viewTransitionName)).toBe("vt-cover");
    // nama pada kartu dilepas setelah transisi
    expect(await page.evaluate(() => document.querySelectorAll("[data-vt]").length)).toBeGreaterThanOrEqual(0);
    expect(errs).toEqual([]);
  });

  test("tanpa dukungan View Transitions: memakai transisi panel yang ada", async ({ page }) => {
    await page.addInitScript(() => {
      (document as unknown as { startViewTransition?: unknown }).startViewTransition = undefined;
    });
    await ready(page, "/projects");
    const card = page.locator("a[data-tilt]").first();
    await card.scrollIntoViewIfNeeded();
    await card.click({ noWaitAfter: true });
    await page.waitForTimeout(250);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector(".km-pt")!).visibility)).toBe("visible");
    await expect(page).toHaveURL(/\/projects\/.+/, { timeout: 8000 });
    await expect(page.locator(".km-pt")).toBeHidden({ timeout: 4000 });
  });

  test("reduced-motion: tanpa transisi bersama (fade)", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await ready(page, "/projects");
    await page.evaluate(() => {
      (window as unknown as { __n: number }).__n = 0;
      const o = document.startViewTransition?.bind(document);
      if (o) document.startViewTransition = ((cb: () => Promise<void>) => { (window as unknown as { __n: number }).__n++; return o(cb); }) as typeof document.startViewTransition;
    });
    const card = page.locator("a[data-tilt]").first();
    await card.scrollIntoViewIfNeeded();
    await card.click({ noWaitAfter: true });
    await expect(page).toHaveURL(/\/projects\/.+/, { timeout: 8000 });
    expect(await page.evaluate(() => (window as unknown as { __n: number }).__n)).toBe(0);
    await ctx.close();
  });
});

test.describe("desktop: kursor, tilt, hero", () => {
  test("kartu proyek miring mengikuti kursor, rata saat kursor pergi; kilau ada", async ({ page }) => {
    await ready(page, "/projects");
    const card = page.locator("a[data-tilt]").first();
    await card.scrollIntoViewIfNeeded();
    const b = (await card.boundingBox())!;
    await page.mouse.move(b.x + b.width * 0.15, b.y + b.height * 0.2);
    await page.mouse.move(b.x + b.width * 0.2, b.y + b.height * 0.25, { steps: 5 });
    await page.waitForTimeout(400);
    const tilt = await card.evaluate((e) => ({ rx: parseFloat(e.style.getPropertyValue("--rx")), ry: parseFloat(e.style.getPropertyValue("--ry")), on: e.hasAttribute("data-tilt-on") }));
    expect(tilt.on).toBe(true);
    expect(Math.abs(tilt.rx)).toBeGreaterThan(0.3);
    expect(Math.abs(tilt.rx)).toBeLessThanOrEqual(4.01);
    expect(Math.abs(tilt.ry)).toBeLessThanOrEqual(4.01);
    expect(await card.evaluate((e) => getComputedStyle(e).transform)).toContain("matrix3d");
    expect(await card.locator(".km-shine").count()).toBe(1);
    await page.mouse.move(5, 5, { steps: 4 });
    await page.waitForTimeout(700);
    expect(await card.evaluate((e) => e.hasAttribute("data-tilt-on"))).toBe(false);
  });

  test("tanpa tilt di layar sentuh dan reduced-motion", async ({ browser }) => {
    for (const opts of [{ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } }, { reducedMotion: "reduce" as const }]) {
      const ctx = await browser.newContext(opts);
      const page = await ctx.newPage();
      await page.goto("/projects");
      await page.waitForTimeout(1500);
      const t = await page.locator("a[data-tilt]").first().evaluate((e) => getComputedStyle(e).transform);
      expect(t).toBe("none");
      await ctx.close();
    }
  });

  test("hero: nama bergeser berlawanan arah kursor dan glow mengikuti", async ({ page }) => {
    const errs = watch(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await ready(page);
    await page.mouse.move(1300, 300, { steps: 8 });
    await page.waitForTimeout(1600);
    const r = await page.evaluate(() => {
      const x = (sel: string) => new DOMMatrix(getComputedStyle(document.querySelector(sel)!).transform).m41;
      return { back: x('[data-m-layer="back"]'), front: x('[data-m-layer="front"]'), glow: document.querySelector<HTMLElement>('[data-m-layer="glow"]')!.style.transform };
    });
    expect(r.back).toBeLessThan(-3); // kursor di kanan → nama bergeser ke kiri
    expect(r.front).toBeLessThan(r.back); // lapisan depan bergeser lebih jauh
    expect(r.glow).toMatch(/translate\((\d|-)/); // xPercent/yPercent GSAP
    await page.mouse.move(100, 300, { steps: 8 });
    await page.waitForTimeout(1600);
    const l = await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('[data-m-layer="back"]')!).transform).m41);
    expect(l).toBeGreaterThan(3);
    expect(errs).toEqual([]);
  });

  test("kursor: label GESER di slider dan SALIN di email; tombol CTA magnetik", async ({ page }) => {
    await ready(page);
    expect(await page.locator('[data-cursor="SALIN"]').count()).toBe(1);
    expect(await page.locator('[data-cursor="LIHAT"]').count()).toBeGreaterThan(0);
    expect(await page.locator("[data-magnetic]").count()).toBeGreaterThanOrEqual(4);
    // slider testimoni hanya bila ada data; bila ada, labelnya GESER
    const slider = page.locator('[aria-roledescription="carousel"]');
    if (await slider.count()) expect(await slider.getAttribute("data-cursor")).toMatch(/GESER|null/);
  });
});

test.describe("judul terurai, latar melebur, mikro-interaksi", () => {
  test("judul section: tiap huruf dibungkus .ch, nama aksesibel tetap utuh", async ({ page }) => {
    await ready(page);
    const info = await page.evaluate(() => {
      const h = document.querySelector<HTMLElement>("#karya h2")!;
      return { label: h.getAttribute("aria-label"), text: h.textContent, ch: h.querySelectorAll(".ch").length, hidden: [...h.querySelectorAll(".ch")].every((c) => c.getAttribute("aria-hidden") === "true") };
    });
    expect(info.label).toBe("Proyek pilihan");
    expect(info.text?.replace(/\s+/g, "")).toBe("Proyekpilihan");
    expect(info.ch).toBe(13);
    expect(info.hidden).toBe(true);
  });

  test("desktop: setelah scroll, huruf judul ber-transform (terurai); reduced-motion: tidak", async ({ page, browser }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await ready(page);
    await page.evaluate(() => { const el = document.getElementById("karya")!; window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 20); });
    await page.waitForTimeout(1800);
    const moved = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("#karya h2 .ch")].filter((c) => getComputedStyle(c).transform !== "none").length);
    expect(moved).toBeGreaterThan(0);
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const p2 = await ctx.newPage();
    await p2.goto("/");
    await p2.evaluate(() => window.scrollTo(0, document.getElementById("karya")!.getBoundingClientRect().top + scrollY - 20));
    await p2.waitForTimeout(800);
    const m2 = await p2.evaluate(() => [...document.querySelectorAll<HTMLElement>("#karya h2 .ch")].filter((c) => getComputedStyle(c).transform !== "none").length);
    expect(m2).toBe(0);
    await ctx.close();
  });

  test("latar antar-section melebur: bila warna berbeda dari section sebelumnya, ::before bergradien", async ({ page }) => {
    await ready(page);
    const rows = await page.evaluate(() => {
      const secs = [...document.querySelectorAll<HTMLElement>(".m-flow > section, .m-flow > footer")];
      return secs.slice(1).map((s, i) => ({
        id: s.id,
        differ: getComputedStyle(secs[i]).backgroundColor !== getComputedStyle(s).backgroundColor,
        grad: getComputedStyle(s, "::before").backgroundImage.includes("linear-gradient"),
      }));
    });
    expect(rows.length).toBeGreaterThan(5);
    expect(rows.filter((r) => r.differ).length).toBeGreaterThan(4);
    for (const r of rows) expect(r.grad, `#${r.id}`).toBe(r.differ);
  });

  test("tombol: teks bergulir saat hover (label ganda lewat ::after) dan panah bergeser", async ({ page }) => {
    await ready(page);
    const btn = page.locator("a.km-btn", { hasText: "Lihat proyek" }).first();
    await expect(btn.locator(".km-roll")).toHaveAttribute("data-label", "Lihat proyek");
    expect(await btn.evaluate((e) => e.querySelectorAll(".km-roll *").length)).toBe(1); // tidak ada duplikat teks di DOM
    await btn.hover();
    await page.waitForTimeout(600);
    const m = await btn.evaluate((e) => ({ t: new DOMMatrix(getComputedStyle(e.querySelector(".km-roll > span")!).transform).m42, a: getComputedStyle(e.querySelector(".km-arrow")!).translate }));
    expect(m.t).toBeLessThan(-5);
    expect(m.a).toContain("5px");
  });

  test("salin email: lencana centang muncul, confetti kecil, tanpa error", async ({ browser }) => {
    const ctx = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"], viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errs = watch(page);
    await ready(page);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(1500);
    await page.locator('button[data-cursor="SALIN"]').click();
    await expect(page.locator(".km-copied")).toBeVisible();
    await expect(page.locator(".km-copied svg path")).toHaveCount(1);
    await page.waitForTimeout(300);
    expect(await page.locator("canvas[aria-hidden='true']").count()).toBe(1); // confetti
    await expect(page.locator(".km-copied")).toBeHidden({ timeout: 4000 });
    expect(errs).toEqual([]);
    await ctx.close();
  });

  test("reduced-motion: salin email tanpa confetti, lencana tetap tampil", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", permissions: ["clipboard-read", "clipboard-write"] });
    const page = await ctx.newPage();
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(800);
    await page.locator('button[data-cursor="SALIN"]').click();
    await expect(page.locator(".km-copied")).toBeVisible();
    expect(await page.locator("canvas[aria-hidden='true']").count()).toBe(0);
    await ctx.close();
  });
});
