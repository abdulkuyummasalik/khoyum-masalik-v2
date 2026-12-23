import { NextResponse } from "next/server";
import { checkAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

/**
 * POST /api/admin/status (Bearer Firebase ID token): untuk dashboard admin.
 * Mengembalikan apakah ADMIN_EMAILS sudah diatur di server dan apakah akun ini termasuk admin.
 * Tidak pernah membocorkan isi daftar email.
 */
export async function POST(req: Request) {
  const c = await checkAdmin(req);
  if (!c.valid) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({
    ok: true,
    adminEmailsConfigured: c.configured,
    isAdmin: c.admin,
    revalidateTokenConfigured: !!process.env.REVALIDATE_TOKEN,
  });
}

export const GET = () => NextResponse.json({ ok: false }, { status: 405 });
