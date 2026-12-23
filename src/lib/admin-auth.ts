import "server-only";
import { isAllowedAdmin, parseAdminEmails } from "@/lib/admin-allow";

export type AdminCheck = { valid: boolean; email?: string; configured: boolean; admin: boolean };

/**
 * Verifikasi Firebase ID token (header `Authorization: Bearer`) ke Identity Toolkit, tanpa firebase-admin.
 * `admin` hanya true bila ADMIN_EMAILS terisi DAN email token ada di daftar (fail-closed).
 */
export async function checkAdmin(req: Request): Promise<AdminCheck> {
  const allow = parseAdminEmails(process.env.ADMIN_EMAILS);
  const configured = allow.length > 0;
  const bearer = req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!bearer || !apiKey) return { valid: false, configured, admin: false };
  try {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: bearer }),
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (!res.ok) return { valid: false, configured, admin: false };
    const user = ((await res.json()) as { users?: { email?: string }[] }).users?.[0];
    if (!user) return { valid: false, configured, admin: false };
    return { valid: true, email: user.email, configured, admin: isAllowedAdmin(allow, user.email) };
  } catch {
    return { valid: false, configured, admin: false };
  }
}
