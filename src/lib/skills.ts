import { visibleRows } from "@/lib/collections";

export type SkillGroup = { title?: string; items?: string[] };
export type Skills = { skills?: { title?: string }[]; skillGroups?: SkillGroup[] };
export type SkillRow = { id: string; name?: string; category?: string; order?: number; published?: boolean };

/** Koleksi `skills` (satu dokumen per skill) → kelompok per kategori, urut menurut `order`; hanya yang terbit. */
export function groupSkills(rows: SkillRow[]): Skills {
  const list = visibleRows(rows).filter((r) => r.name);
  const groups = new Map<string, string[]>();
  for (const r of list) {
    const key = r.category?.trim() || "Lainnya";
    groups.set(key, [...(groups.get(key) ?? []), r.name as string]);
  }
  return {
    skills: list.map((r) => ({ title: r.name })),
    skillGroups: [...groups].map(([title, items]) => ({ title, items })),
  };
}
