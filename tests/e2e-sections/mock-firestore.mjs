// Server tiruan Firestore REST (baca-saja) untuk e2e: menyajikan data uji lokal, TIDAK menyentuh Firestore asli.
// Pakai: node mock-firestore.mjs <port> <skenario: inactive|empty>
import http from "node:http";

const [port = "4312", scenario = "inactive"] = process.argv.slice(2);

const enc = (v) =>
  typeof v === "string" ? { stringValue: v }
  : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v })
  : Array.isArray(v) ? { arrayValue: { values: v.map(enc) } }
  : v && typeof v === "object" ? { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } }
  : { nullValue: null };
const doc = (col, id, data) => ({
  name: `projects/x/databases/(default)/documents/${col}/${id}`,
  fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, enc(v)])),
  updateTime: "2026-12-01T00:00:00Z",
});

const sections = {
  items: [
    { id: "beranda", enabled: true, label: "Beranda" },
    { id: "tentang", enabled: true, label: "Tentang" },
    { id: "tulisan", enabled: true, label: "Tulisan" },
    { id: "karya", enabled: true, label: "Karya" },
    { id: "keahlian", enabled: true, label: "Keahlian" },
    { id: "pengalaman", enabled: true, label: "Pengalaman" },
    { id: "layanan", enabled: true, label: "Jasa" },
    { id: "sertifikat", enabled: false, label: "Sertifikat" },
    { id: "galeri", enabled: false, label: "Galeri" },
    { id: "testimoni", enabled: false, label: "Testimoni" },
    { id: "kontak", enabled: true, label: "Kontak" },
  ],
  listPages: { projects: false, blog: true, gallery: false },
};
const proj = (slug, title, order, extra = {}) => ({ slug, title, category: "Fullstack", description: `Ringkasan ${title}`, tags: ["Go"], order, ...extra });

const DATA = {
  inactive: {
    "settings/sections": sections,
    "settings/landing": {
      hero: { name: "Uji Coba", title: "Penguji", headline: "Saya *Italik* kata penguji", status: "Terbuka untuk proyek", email: "uji@example.com" },
      contact: { email: "uji@example.com" },
    },
    projects: [
      ["proyek-dua", proj("proyek-dua", "Proyek Dua", 2, { featured: true, published: true })],
      ["proyek-satu", proj("proyek-satu", "Proyek Satu", 1, { featured: true })], // published hilang = true
      ["proyek-draf", proj("proyek-draf", "Proyek Draf", 3, { published: false })],
      ["proyek-biasa", proj("proyek-biasa", "Proyek Biasa", 4, { featured: false })],
    ],
    blog: [
      ["catatan-satu", { slug: "catatan-satu", title: "Catatan Satu", excerpt: "isi", date: "Feb 2026", content: "Halo dunia.", published: true }],
      ["catatan-draf", { slug: "catatan-draf", title: "Catatan Draf", excerpt: "x", date: "Mar 2026", content: "x", published: false }],
    ],
    gallery: [["g1", { slug: "g1", alt: "Visual Satu", src: "", tags: ["UI"], published: true, order: 1 }]],
    testimonials: [["t1", { name: "Tester", role: "QA", quote: "Bagus sekali", published: true, order: 1 }]],
    skills: [
      ["s1", { name: "React", category: "Frontend", order: 1 }],
      ["s2", { name: "Go", category: "Backend", order: 2 }],
      ["s3", { name: "PostgreSQL", category: "Data", order: 3 }],
      ["s4", { name: "Vue", category: "Frontend", order: 4, published: false }],
    ],
    experience: [["e1", { company: "PT Contoh", role: "Developer", start: "Januari 2025", end: "", current: true, published: true, order: 1 }]],
    services: [
      ["l1", { title: "Layanan A", desc: "Deskripsi A", chips: ["x"], link: "#kontak", highlighted: true, order: 1 }],
      ["l2", { title: "Layanan B", desc: "Deskripsi B", chips: ["y"], link: "#kontak", highlighted: true, order: 2 }],
    ],
    certificates: [],
    "about/data": { profile: { p1: "Profil satu", p2: "Profil dua" }, stats: [{ n: 3, l: "Proyek" }] },
  },
  empty: {},
};
const data = DATA[scenario] ?? {};

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://x");
  const path = decodeURIComponent(url.pathname.replace(/^\/+/, ""));
  const send = (code, body) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
  if (req.method !== "GET") return send(405, {});
  if (path === "__health") return send(200, { ok: true, scenario });
  const parts = path.split("/");
  if (parts.length === 2) {
    // dokumen tunggal: settings/landing, about/data, atau item koleksi
    const direct = data[path];
    if (direct && !Array.isArray(direct)) return send(200, doc(parts[0], parts[1], direct));
    const hit = (data[parts[0]] ?? []).find?.(([id]) => id === parts[1]);
    return hit ? send(200, doc(parts[0], hit[0], hit[1])) : send(404, { error: { code: 404 } });
  }
  const list = data[parts[0]];
  if (Array.isArray(list)) return send(200, { documents: list.map(([id, d]) => doc(parts[0], id, d)) });
  return send(200, {});
});
server.listen(Number(port), "127.0.0.1", () => console.log(`mock firestore ${scenario} @ ${port}`));
