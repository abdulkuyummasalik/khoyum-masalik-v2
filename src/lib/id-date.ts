// Tanggal gaya Indonesia ("14 Feb 2026" / "Feb 2026") ↔ ISO ("2026-02-14"). Murni; dipakai server, admin, dan tes.
const MONTHS: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, mei: 4, jun: 5, jul: 6, agu: 7, agt: 7, sep: 8, okt: 9, nov: 10, des: 11 };
const NAMES = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** "Des 2025" / "14 Feb 2026" → timestamp (0 bila tidak terbaca). */
export function parseIdDate(s?: string): number {
  const m = s?.trim().toLowerCase().match(/^(?:(\d{1,2})\s+)?([a-z]{3})[a-z]*\s+(\d{4})$/);
  if (!m) return Date.parse(s ?? "") || 0;
  return new Date(Number(m[3]), MONTHS[m[2]] ?? 0, Number(m[1] ?? 1)).getTime();
}

/** "2026-02-14" → "14 Feb 2026" ("" bila tidak valid). */
export function toIdDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return "";
  const mo = Number(m[2]) - 1;
  if (mo < 0 || mo > 11) return "";
  return `${Number(m[3])} ${NAMES[mo]} ${m[1]}`;
}

/** Teks tanggal tersimpan → ISO untuk <input type="date"> ("" bila tidak terbaca). */
export function fromIdDate(s?: string): string {
  const t = parseIdDate(s);
  if (!t) return "";
  const d = new Date(t);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
