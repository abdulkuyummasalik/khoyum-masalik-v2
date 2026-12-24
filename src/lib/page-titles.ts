// Tujuan transisi halaman: teks raksasa yang tampil di tengah layar saat panel menutup (murni, bisa diuji).
export type Destination = { title: string; section: string; index: string };

const SECTIONS: Record<string, Destination> = {
  "": { title: "BERANDA", section: "Beranda", index: "01" },
  projects: { title: "PROYEK", section: "Proyek", index: "02" },
  blog: { title: "TULISAN", section: "Tulisan", index: "03" },
  gallery: { title: "GALERI", section: "Galeri", index: "04" },
};

/** Potong rapi di batas kata (maks. `max` karakter), tambahkan elipsis bila terpotong. */
export function clipTitle(text: string, max = 28): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max + 1);
  const i = cut.lastIndexOf(" ");
  return `${(i > max * 0.5 ? cut.slice(0, i) : t.slice(0, max)).replace(/[\s,.:;–-]+$/, "")}…`;
}

const humanize = (slug: string) => decodeURIComponent(slug).replace(/[-_]+/g, " ");

/**
 * Nama tujuan dari path. Halaman daftar memakai nama bagian ("PROYEK"); halaman detail memakai judul dari tautan
 * (data-pt-title) bila ada, bila tidak diturunkan dari slug. Hasil selalu huruf besar dan dipotong rapi.
 */
export function destinationOf(pathname: string, linkTitle?: string | null): Destination {
  const [first = "", second] = pathname.split("/").filter(Boolean);
  const base = SECTIONS[first] ?? { title: "", section: first ? humanize(first) : "Beranda", index: "—" };
  if (!second) return { ...base, title: base.title || clipTitle(humanize(first || "beranda")).toUpperCase() };
  const raw = linkTitle?.trim() || humanize(second);
  return { ...base, title: clipTitle(raw).toUpperCase() };
}
