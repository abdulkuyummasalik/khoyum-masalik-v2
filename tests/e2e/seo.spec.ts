import { expect, test } from "@playwright/test";
import { checkBlocks, extractBlocks } from "../../scripts/jsonld-check.mjs";

// Uji SEO baca-saja: tidak login, tidak menulis ke Firestore.
const WWW = "https://www.abdulkuyummasalik.my.id";

test.describe("sitemap dan robots", () => {
  test("/sitemap.xml valid, URL unik, host www, tanpa admin/login", async ({ request }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toMatch(/xml/);
    const xml = await res.text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs.length).toBeGreaterThan(3);
    expect(new Set(locs).size).toBe(locs.length);
    for (const l of locs) {
      expect(l.startsWith(WWW)).toBe(true);
      expect(l).not.toMatch(/\/(admin|login)/);
    }
    expect(locs).toContain(WWW);
    expect(xml).not.toMatch(/khoyummasalik\.(vercel\.app|my\.id)/);
  });
  test("/robots.txt melarang admin dan login serta menunjuk sitemap www", async ({ request }) => {
    const txt = await (await request.get("/robots.txt")).text();
    expect(txt).toMatch(/Disallow: \/admin/);
    expect(txt).toMatch(/Disallow: \/login/);
    expect(txt).toContain(`Sitemap: ${WWW}/sitemap.xml`);
  });
});

test.describe("meta dan JSON-LD", () => {
  test("beranda: title, description, canonical, OG, Twitter, JSON-LD lengkap", async ({ page }) => {
    await page.goto("/", { waitUntil: "load" });
    const title = await page.title();
    expect(title).toMatch(/^Abdul Kuyum Masalik \(Khoyum Masalik\)/);
    expect(title).toMatch(/IBM Maximo/);
    const desc = await page.locator('meta[name="description"]').getAttribute("content");
    expect((desc ?? "").length).toBeGreaterThan(80);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${WWW}`);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", WWW);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    const og = await page.locator('meta[property="og:image"]').first().getAttribute("content");
    expect(og).toMatch(new RegExp(`^${WWW}/opengraph-image`));
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("body")).toContainText("Abdul Kuyum Masalik (Khoyum Masalik) adalah software engineer dan IT consultant IBM Maximo di Bogor.", { useInnerText: false });

    const blocks = extractBlocks(await page.content());
    expect(checkBlocks(blocks)).toEqual([]);
    const nodes = blocks.flatMap((b) => [JSON.parse(b)].flat()) as Record<string, unknown>[];
    const types = nodes.map((n) => n["@type"]);
    expect(types).toEqual(expect.arrayContaining(["WebSite", "Person", "ProfilePage"]));
    const person = nodes.find((n) => n["@type"] === "Person") as Record<string, unknown>;
    expect(person["@id"]).toBe(`${WWW}/#person`);
    expect(person.name).toBe("Abdul Kuyum Masalik");
    expect(person.address).toMatchObject({ addressLocality: "Bogor", addressCountry: "ID" });
  });

  for (const path of ["/projects", "/blog", "/gallery"]) {
    test(`${path}: canonical www, title unik ≤ 60, deskripsi 120-160, BreadcrumbList`, async ({ page }) => {
      await page.goto(path, { waitUntil: "load" });
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${WWW}${path}`);
      const title = await page.title();
      expect(title.length).toBeLessThanOrEqual(60);
      expect(title).toMatch(/\| Abdul Kuyum Masalik$/);
      const desc = (await page.locator('meta[name="description"]').getAttribute("content")) ?? "";
      expect(desc.length).toBeGreaterThanOrEqual(120);
      expect(desc.length).toBeLessThanOrEqual(160);
      await expect(page.locator("h1")).toHaveCount(1);
      const blocks = extractBlocks(await page.content());
      expect(checkBlocks(blocks)).toEqual([]);
      expect(blocks.join()).toContain("BreadcrumbList");
    });
  }

  test("artikel pertama: BlogPosting dengan author → #person dan canonical sendiri", async ({ page, request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const post = [...xml.matchAll(/<loc>([^<]+\/blog\/[^<]+)<\/loc>/g)][0]?.[1];
    test.skip(!post, "belum ada artikel terbit");
    const path = new URL(post as string).pathname;
    await page.goto(path, { waitUntil: "load" });
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", post as string);
    const blocks = extractBlocks(await page.content());
    expect(checkBlocks(blocks)).toEqual([]);
    const posting = blocks.flatMap((b) => [JSON.parse(b)].flat()).find((n: Record<string, unknown>) => n["@type"] === "BlogPosting") as { author?: { "@id"?: string }; datePublished?: string; image?: string } | undefined;
    expect(posting?.author?.["@id"]).toBe(`${WWW}/#person`);
    expect(posting?.datePublished).toBeTruthy();
    expect(String(posting?.image)).toMatch(/^https:\/\/www\.abdulkuyummasalik\.my\.id\//);
    await expect(page.locator("h1")).toHaveCount(1);
  });

  test("gambar OG dinamis tersedia (1200x630 PNG)", async ({ page, request }) => {
    await page.goto("/", { waitUntil: "load" });
    const og = (await page.locator('meta[property="og:image"]').first().getAttribute("content")) as string;
    const res = await request.get(new URL(og).pathname);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toMatch(/image\/png/);
    const buf = await res.body();
    expect(buf.readUInt32BE(16)).toBe(1200);
    expect(buf.readUInt32BE(20)).toBe(630);
  });
});

test.describe("redirect host", () => {
  for (const host of ["abdulkuyummasalik.my.id", "khoyummasalik.vercel.app", "khoyummasalik.my.id", "www.khoyummasalik.my.id"]) {
    test(`${host} → www, path dan query dipertahankan, permanen`, async ({ request }) => {
      const res = await request.get("/blog/contoh?utm=1", { headers: { host }, maxRedirects: 0 });
      expect([301, 308]).toContain(res.status());
      expect(res.headers()["location"]).toBe(`${WWW}/blog/contoh?utm=1`);
    });
  }
  test("host kanonik tidak dialihkan", async ({ request }) => {
    const res = await request.get("/", { headers: { host: "www.abdulkuyummasalik.my.id" }, maxRedirects: 0 });
    expect(res.status()).toBe(200);
  });
});
