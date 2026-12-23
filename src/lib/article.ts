import { slugify } from "@/lib/format";

export type Block =
  | { t: "p"; text: string; lead?: boolean }
  | { t: "h2" | "h3"; text: string; id: string }
  | { t: "quote"; text: string }
  | { t: "list"; ordered: boolean; items: string[] }
  | { t: "code"; text: string };

/**
 * Ubah konten CMS (array paragraf atau string) menjadi blok terstruktur. Tidak ada HTML mentah:
 * semua teks dirender sebagai teks React, jadi aman tanpa dangerouslySetInnerHTML.
 * Penanda sederhana: "## " H2, "### " H3, "> " kutipan, "- " / "1. " daftar, ``` blok kode.
 */
export function parseArticle(content: string[] | string | undefined): Block[] {
  const raw = Array.isArray(content) ? content.filter((s) => typeof s === "string").join("\n\n") : (content ?? "");
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  const used = new Set<string>();
  const uid = (text: string) => {
    let id = slugify(text) || "bagian";
    for (let n = 2; used.has(id); n++) id = `${slugify(text) || "bagian"}-${n}`;
    used.add(id);
    return id;
  };
  let buf: string[] = [];
  const flush = () => {
    if (!buf.length) return;
    const text = buf.join(" ").trim();
    if (text) blocks.push({ t: "p", text });
    buf = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith("```")) {
      flush();
      const code: string[] = [];
      for (i++; i < lines.length && !lines[i].trim().startsWith("```"); i++) code.push(lines[i]);
      blocks.push({ t: "code", text: code.join("\n") });
      continue;
    }
    const h = line.match(/^(#{2,3})\s+(.+)$/);
    if (h) {
      flush();
      blocks.push({ t: h[1].length === 2 ? "h2" : "h3", text: h[2].trim(), id: uid(h[2]) });
      continue;
    }
    if (/^>\s?/.test(line)) {
      flush();
      const q: string[] = [line.replace(/^>\s?/, "")];
      while (i + 1 < lines.length && /^>\s?/.test(lines[i + 1])) q.push(lines[++i].replace(/^>\s?/, ""));
      blocks.push({ t: "quote", text: q.join(" ").trim() });
      continue;
    }
    const li = line.match(/^(?:([-*])|(\d+)\.)\s+(.+)$/);
    if (li) {
      flush();
      const ordered = !!li[2];
      const items = [li[3]];
      while (i + 1 < lines.length) {
        const n = lines[i + 1].match(/^(?:([-*])|(\d+)\.)\s+(.+)$/);
        if (!n || !!n[2] !== ordered) break;
        items.push(n[3]);
        i++;
      }
      blocks.push({ t: "list", ordered, items });
      continue;
    }
    if (!line.trim()) flush();
    else buf.push(line.trim());
  }
  flush();
  const first = blocks.find((b) => b.t === "p");
  if (first && first.t === "p") first.lead = true;
  return blocks;
}

export type Inline = { t: "text" | "b" | "code"; v: string };

/** Pecah teks menjadi bagian biasa, **tebal**, dan `kode` (tanpa HTML mentah; dirender sebagai elemen React). */
export function splitInline(text: string): Inline[] {
  const out: Inline[] = [];
  const re = /\*\*([^*]+)\*\*|`([^`]+)`/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ t: "text", v: text.slice(last, m.index) });
    out.push(m[1] !== undefined ? { t: "b", v: m[1] } : { t: "code", v: m[2] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ t: "text", v: text.slice(last) });
  return out;
}
