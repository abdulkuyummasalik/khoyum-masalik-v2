// Definisi section beranda + penyelesaian pengaturan `settings/sections`. Murni (dipakai server, klien, dan tes).

export type SectionId =
  | "beranda" | "tentang" | "keahlian" | "karya" | "pengalaman" | "layanan"
  | "sertifikat" | "galeri" | "testimoni" | "tulisan" | "kontak";

export type SectionDef = {
  id: SectionId;
  /** Nama bagian di admin. */
  name: string;
  /** Label default di navbar/menu/palet. */
  label: string;
  /** Terkunci: tidak bisa dimatikan maupun dipindah. */
  locked?: boolean;
  /** Koleksi Firestore yang mengisi section (untuk dashboard). */
  collection?: string;
};

export const SECTION_DEFS: readonly SectionDef[] = [
  { id: "beranda", name: "Hero", label: "Beranda", locked: true },
  { id: "tentang", name: "Tentang", label: "Tentang" },
  { id: "keahlian", name: "Keahlian", label: "Keahlian", collection: "skills" },
  { id: "karya", name: "Karya", label: "Karya", collection: "projects" },
  { id: "pengalaman", name: "Pengalaman", label: "Pengalaman", collection: "experience" },
  { id: "layanan", name: "Layanan", label: "Layanan", collection: "services" },
  { id: "sertifikat", name: "Sertifikat & CV", label: "Sertifikat", collection: "certificates" },
  { id: "galeri", name: "Galeri", label: "Galeri", collection: "gallery" },
  { id: "testimoni", name: "Testimoni", label: "Testimoni", collection: "testimonials" },
  { id: "tulisan", name: "Tulisan", label: "Tulisan", collection: "blog" },
  { id: "kontak", name: "Kontak", label: "Kontak", locked: true },
] as const;

export const SECTION_IDS = SECTION_DEFS.map((s) => s.id);

/** Halaman daftar terpisah yang bisa dimatikan. */
export const LIST_PAGES = [
  { key: "projects", path: "/projects", name: "Semua proyek", label: "Proyek" },
  { key: "blog", path: "/blog", name: "Tulisan & catatan", label: "Tulisan" },
  { key: "gallery", path: "/gallery", name: "Galeri visual", label: "Galeri" },
] as const;
export type ListPageKey = (typeof LIST_PAGES)[number]["key"];

/** Bentuk dokumen `settings/sections` di Firestore. */
export type SectionsDoc = {
  items?: { id?: string; enabled?: boolean; label?: string }[];
  listPages?: Partial<Record<ListPageKey, boolean>>;
};

export type ResolvedSection = SectionDef & { enabled: boolean; menuLabel: string };

const byId = new Map(SECTION_DEFS.map((d) => [d.id as string, d]));

/**
 * Daftar section menurut pengaturan: urutan `items`, id tak dikenal dibuang, id yang belum tercatat ditambahkan di
 * akhir (urutan default). Dokumen kosong/hilang = semua aktif dengan urutan default. Hero selalu pertama dan Kontak
 * selalu terakhir; keduanya selalu aktif.
 */
export function resolveSections(doc?: SectionsDoc | null): ResolvedSection[] {
  const seen = new Set<string>();
  const ordered: { def: SectionDef; enabled: boolean; label?: string }[] = [];
  for (const it of Array.isArray(doc?.items) ? doc!.items : []) {
    const def = it?.id ? byId.get(it.id) : undefined;
    if (!def || seen.has(def.id)) continue;
    seen.add(def.id);
    ordered.push({ def, enabled: it.enabled !== false, label: typeof it.label === "string" ? it.label : undefined });
  }
  for (const def of SECTION_DEFS) if (!seen.has(def.id)) ordered.push({ def, enabled: true });

  const movable = ordered.filter((o) => !o.def.locked);
  const first = ordered.find((o) => o.def.id === "beranda")!;
  const last = ordered.find((o) => o.def.id === "kontak")!;
  return [first, ...movable, last].map((o) => ({
    ...o.def,
    enabled: o.def.locked ? true : o.enabled,
    menuLabel: o.label?.trim() || o.def.label,
  }));
}

/** Hanya section aktif, berurutan. */
export const activeSections = (doc?: SectionsDoc | null): ResolvedSection[] => resolveSections(doc).filter((s) => s.enabled);

export type MenuItem = { id: string; label: string };

/** Item menu layar penuh / palet perintah: section aktif selain Hero. */
export const menuItems = (doc?: SectionsDoc | null): MenuItem[] =>
  activeSections(doc).filter((s) => s.id !== "beranda").map((s) => ({ id: s.id, label: s.menuLabel }));

const NAV_PREFERRED = ["tentang", "karya", "pengalaman", "kontak"];
/** Maks 4 link navbar: pilihan utama bila aktif, sisanya diisi section aktif berikutnya; urutan mengikuti beranda. */
export function navLinks(doc?: SectionsDoc | null, max = 4): MenuItem[] {
  const items = menuItems(doc);
  const picked = new Set(items.filter((i) => NAV_PREFERRED.includes(i.id)).map((i) => i.id));
  for (const i of items) if (picked.size < max) picked.add(i.id);
  return items.filter((i) => picked.has(i.id)).slice(0, max);
}

/** Apakah halaman daftar (/projects, /blog, /gallery) aktif? Default aktif. */
export const listPageEnabled = (doc: SectionsDoc | null | undefined, key: ListPageKey): boolean => doc?.listPages?.[key] !== false;

/** Dokumen `settings/sections` dari state admin (urutan array = urutan tampil). */
export function toSectionsDoc(rows: { id: SectionId; enabled: boolean; label: string }[], listPages: Record<ListPageKey, boolean>): SectionsDoc {
  return {
    items: rows.map((r) => {
      const def = byId.get(r.id)!;
      return { id: r.id, enabled: def.locked ? true : r.enabled, label: r.label.trim() || def.label };
    }),
    listPages,
  };
}
