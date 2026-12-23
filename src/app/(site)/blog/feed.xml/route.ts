import { getPosts, parseIdDate } from "@/lib/content";
import { absUrl } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const revalidate = 3600;

const esc = (s = "") => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** RSS 2.0 untuk /blog: memudahkan penemuan tulisan oleh pembaca feed dan mesin pencari. */
export async function GET() {
  const posts = (await getPosts()).slice(0, 30);
  const items = posts
    .map((p) => {
      const url = absUrl(`/blog/${p.slug}`);
      const t = parseIdDate(p.date);
      return `<item><title>${esc(p.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid>${t ? `<pubDate>${new Date(t).toUTCString()}</pubDate>` : ""}<description>${esc(p.excerpt)}</description>${(p.tags ?? []).map((c) => `<category>${esc(c)}</category>`).join("")}</item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(`Tulisan & catatan — ${SITE.name}`)}</title><link>${SITE.url}/blog</link><description>${esc("Catatan teknis tentang pengembangan web, performa, dan sistem.")}</description><language>id</language><atom:link href="${SITE.url}/blog/feed.xml" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
