import { expect, test, type Page } from "@playwright/test";

// Mengumpulkan error konsol/halaman agar setiap tes bisa memastikan halaman bersih.
function watchErrors(page: Page) {
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(`console: ${m.text()}`);
  });
  return errs;
}

test.describe("rute publik", () => {
  for (const path of ["/", "/projects", "/blog", "/gallery"]) {
    test(`${path} tampil tanpa error, satu h1, satu main`, async ({ page }) => {
      const errs = watchErrors(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      expect(errs).toEqual([]);
    });
  }

  test("beranda: h1 memuat nama lengkap dan skip link", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Abdul Kuyum Masalik (Khoyum Masalik)");
    await expect(page.getByRole("link", { name: /lewati ke konten/i })).toHaveCount(1);
  });

  test("404 sungguhan berstatus 404 dan noindex", async ({ page }) => {
    const res = await page.goto("/halaman-yang-tidak-ada");
    expect(res?.status()).toBe(404);
    await expect(page.getByText("Halaman ini hilang arah.")).toBeVisible();
    const robots = await page.locator('meta[name="robots"]').evaluateAll((els) => els.map((e) => e.getAttribute("content")).join(","));
    expect(robots).toMatch(/noindex/);
    for (const p of ["/projects/slug-tidak-ada", "/blog/slug-tidak-ada", "/gallery/slug-tidak-ada"]) {
      expect((await page.goto(p))?.status(), p).toBe(404);
    }
  });

  test("robots.txt dan sitemap.xml", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toMatch(/Disallow: \/admin/);
    expect(robots).toMatch(/Sitemap:/);
    const sm = await request.get("/sitemap.xml");
    expect(sm.status()).toBe(200);
    expect(await sm.text()).toContain("<urlset");
  });

  test("logo wajah, ikon, RSS, dan JSON-LD beranda", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Khoyum Masalik, beranda" })).toBeVisible();
    for (const p of ["/favicon.ico", "/favicon-32.png", "/apple-touch-icon.png", "/icon-512.png", "/icon-maskable-512.png", "/logo-face.png"]) {
      const r = await request.get(p);
      expect(r.status(), p).toBe(200);
      expect(r.headers()["content-type"], p).toMatch(/image\//);
    }
    const feed = await request.get("/blog/feed.xml");
    expect(feed.status()).toBe(200);
    expect(await feed.text()).toContain("<rss");
    const sm = await (await request.get("/sitemap.xml")).text();
    expect(sm).toContain("<lastmod>");
    const types = await page.locator('script[type="application/ld+json"]').evaluateAll((els) =>
      els.flatMap((e) => {
        const j = JSON.parse(e.textContent || "null");
        return (Array.isArray(j) ? j : [j]).map((x: { "@type": string }) => x["@type"]);
      }),
    );
    expect(types).toEqual(expect.arrayContaining(["Person", "WebSite", "ProfilePage"]));
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
  });

  test("header keamanan dasar", async ({ request }) => {
    const h = (await request.get("/")).headers();
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["referrer-policy"]).toBeTruthy();
    expect(h["x-frame-options"]).toBeTruthy();
    expect(h["strict-transport-security"]).toBeTruthy();
    expect(h["content-security-policy-report-only"] ?? h["content-security-policy"]).toBeTruthy();
  });

  test("tidak ada luapan horizontal di 320, 390, 768, 1024", async ({ page }) => {
    for (const w of [320, 390, 768, 1024]) {
      await page.setViewportSize({ width: w, height: 900 });
      for (const p of ["/", "/projects", "/blog", "/gallery"]) {
        await page.goto(p);
        const over = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
        expect(over, `${p} @${w}`).toBe(false);
      }
    }
  });
});

test.describe("interaksi", () => {
  test("menu layar penuh: buka, fokus terkunci, Esc menutup", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Buka menu" });
    await toggle.click();
    const menu = page.getByRole("dialog", { name: "Menu navigasi" }).or(page.locator("#menu-penuh"));
    await expect(menu).toBeVisible();
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(() => !!document.activeElement?.closest("#menu-penuh, nav[aria-label='Navigasi utama']") || !!document.activeElement?.closest("[aria-label='Menu navigasi']"));
      expect(inside, `fokus keluar menu pada Tab ke-${i + 1}`).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(page.locator("#menu-penuh")).toHaveAttribute("aria-hidden", "true"); // tertutup: inert + aria-hidden
    await expect(page.getByRole("button", { name: "Buka menu" })).toBeFocused(); // fokus kembali ke pemicu
  });

  test("command palette: Ctrl+K, cari, pilih aksen, Esc", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.keyboard.press("Control+k");
    const box = page.getByRole("combobox", { name: "Cari perintah" });
    await expect(box).toBeFocused();
    await box.fill("violet");
    await expect(page.getByRole("option")).toHaveCount(1);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("combobox")).toHaveCount(0);
    await expect(page.locator("html")).toHaveAttribute("data-accent", "violet");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-accent", "violet"); // tersimpan, tanpa flash
    await page.keyboard.press("Control+k");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("combobox")).toHaveCount(0);
  });

  test("pemilih aksen di footer", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Aksen Mint" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-accent", "mint");
    await page.getByRole("button", { name: "Aksen Oranye" }).click();
    await expect(page.locator("html")).not.toHaveAttribute("data-accent", /.+/);
  });

  test("form kontak (bila ada) memakai field wajib dan honeypot tersembunyi", async ({ page }) => {
    await page.goto("/");
    const open = page.getByRole("button", { name: "Kirim pesan" }).first();
    test.skip((await open.count()) === 0, "Formspree ID tidak tersedia di lingkungan ini");
    await open.click();
    const dlg = page.getByRole("dialog");
    await expect(dlg).toBeVisible();
    for (const n of ["name", "email", "message"]) await expect(dlg.locator(`[name="${n}"]`)).toHaveAttribute("required", "");
    await expect(dlg.locator('[name="_gotcha"]')).toHaveAttribute("tabindex", "-1");
    await page.keyboard.press("Escape");
    await expect(dlg).toBeHidden();
  });
});

test.describe("admin dan login", () => {
  test("/admin tanpa login diarahkan ke /login?next=", async ({ page }) => {
    await page.goto("/admin");
    await page.waitForURL(/\/login\?next=%2Fadmin/, { timeout: 15_000 });
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator("main form, form").first()).toBeVisible();
  });
  test("/login noindex tanpa Navbar situs", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.getByRole("navigation", { name: "Navigasi utama" })).toHaveCount(0);
  });
});
