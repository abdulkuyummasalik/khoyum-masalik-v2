// Normalisasi isian Profil & Situs (murni, diuji unit).

/** Nomor WA atau URL wa.me → URL wa.me. Kosong/tidak valid → "". */
export function normalizeWhatsapp(input: string): string {
  const s = input.trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  let d = s.replace(/[^\d]/g, "");
  if (d.startsWith("0")) d = `62${d.slice(1)}`;
  return d.length >= 8 && d.length <= 15 ? `https://wa.me/${d}` : "";
}
/** URL wa.me → nomor untuk ditampilkan di form. */
export const whatsappToInput = (url?: string): string => url?.match(/wa\.me\/(\d{8,15})/)?.[1] ?? url ?? "";

/** Isian CV: ID Google Drive, URL Drive, atau URL lain → { googleDriveId, cvUrl }. */
export function parseCv(input: string): { googleDriveId: string; cvUrl: string } {
  const s = input.trim();
  if (!s) return { googleDriveId: "", cvUrl: "" };
  const drive = s.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{10,})/);
  if (drive) return { googleDriveId: drive[1], cvUrl: "" };
  if (/^https?:\/\//i.test(s)) return { googleDriveId: "", cvUrl: s };
  return /^[\w-]{10,}$/.test(s) ? { googleDriveId: s, cvUrl: "" } : { googleDriveId: "", cvUrl: "" };
}
export const cvToInput = (r?: { googleDriveId?: string; cvUrl?: string }): string => r?.cvUrl || r?.googleDriveId || "";

/** Pecah headline dengan penanda *kata* → bagian teks (untuk pratinjau). */
export function splitHeadline(text: string): { before: string; em: string; after: string } | null {
  const m = text.match(/\*([^*]+)\*/);
  return m && m.index !== undefined ? { before: text.slice(0, m.index), em: m[1], after: text.slice(m.index + m[0].length) } : null;
}
