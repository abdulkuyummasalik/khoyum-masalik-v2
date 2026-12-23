import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { checkAdmin } from "@/lib/admin-auth";
import { FIRESTORE_TAG } from "@/lib/firestore-server";

export const dynamic = "force-dynamic";

/**
 * POST /api/revalidate: menyegarkan halaman publik setelah konten diubah.
 * Dua cara otorisasi (salah satu cukup):
 *  1. `x-revalidate-token: <REVALIDATE_TOKEN>`: untuk pemanggilan manual/otomatis (curl, webhook).
 *  2. `Authorization: Bearer <Firebase ID token>`: dipakai dashboard admin; token diverifikasi ke
 *     Identity Toolkit (tanpa firebase-admin). ADMIN_EMAILS wajib diisi (dipisah koma); bila kosong semua permintaan jalur ini ditolak (fail-closed).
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
  // Jalur admin: fail-closed. ADMIN_EMAILS kosong → ditolak, bukan "semua pengguna Firebase boleh".
  return (await checkAdmin(req)).admin;
}

export async function POST(req: Request) {
  if (limited(req)) return NextResponse.json({ ok: false }, { status: 429 });
  if (!(await authorized(req))) return NextResponse.json({ ok: false }, { status: 401 });
  revalidateTag(FIRESTORE_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, revalidatedAt: Date.now() });
}

export const GET = () => NextResponse.json({ ok: false }, { status: 405 });
