import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { FIRESTORE_TAG } from "@/lib/firestore-server";

export const dynamic = "force-dynamic";

/**
 * POST /api/revalidate: menyegarkan halaman publik setelah konten diubah.
 * Dua cara otorisasi (salah satu cukup):
 *  1. `x-revalidate-token: <REVALIDATE_TOKEN>`: untuk pemanggilan manual/otomatis (curl, webhook).
 *  2. `Authorization: Bearer <Firebase ID token>`: dipakai dashboard admin; token diverifikasi ke
 *     Identity Toolkit (tanpa firebase-admin). Bila ADMIN_EMAILS diisi (dipisah koma), hanya email itu yang boleh.
 * Token rahasia tidak pernah dikirim ke browser.
 */
/** Pembatas sederhana per-IP (di memori instance; best effort): maksimal 20 permintaan per menit. */
const hits = new Map<string, { n: number; reset: number }>();
function limited(req: Request): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  if (hits.size > 500) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  const h = hits.get(ip);
  if (!h || h.reset < now) {
    hits.set(ip, { n: 1, reset: now + 60_000 });
    return false;
  }
  return ++h.n > 20;
}

async function authorized(req: Request): Promise<boolean> {
  const secret = process.env.REVALIDATE_TOKEN;
  const given = req.headers.get("x-revalidate-token");
  if (secret && given && given === secret) return true;

  const bearer = req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!bearer || !apiKey) return false;
  try {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: bearer }),
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (!res.ok) return false;
    const user = ((await res.json()) as { users?: { email?: string }[] }).users?.[0];
    if (!user) return false;
    const allow = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    return allow.length === 0 || allow.includes((user.email ?? "").toLowerCase());
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (limited(req)) return NextResponse.json({ ok: false }, { status: 429 });
  if (!(await authorized(req))) return NextResponse.json({ ok: false }, { status: 401 });
  revalidateTag(FIRESTORE_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, revalidatedAt: Date.now() });
}

export const GET = () => NextResponse.json({ ok: false }, { status: 405 });
