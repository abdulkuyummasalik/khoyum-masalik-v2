/** Daftar email admin dari `ADMIN_EMAILS` (dipisah koma, huruf kecil). */
export const parseAdminEmails = (raw: string | undefined): string[] =>
  (raw ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

/** Fail-closed: daftar kosong = tidak ada yang diizinkan. */
export const isAllowedAdmin = (allow: string[], email: string | undefined): boolean =>
  allow.length > 0 && !!email && allow.includes(email.trim().toLowerCase());
