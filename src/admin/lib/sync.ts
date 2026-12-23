"use client";
import { toast } from "sonner";
import type { AdminData } from "./adapter";

export const SYNC_OK = "Tersimpan, situs diperbarui";
export const SYNC_LATE = "Tersimpan, situs diperbarui dalam ±5 menit";

/** Segarkan situs publik lalu tampilkan toast hasilnya. Mengembalikan true bila revalidasi berhasil. */
export async function syncSite(data: AdminData, message?: { ok?: string; late?: string }): Promise<boolean> {
  const ok = await data.revalidate();
  if (ok) toast.success(message?.ok ?? SYNC_OK);
  else toast.warning(message?.late ?? SYNC_LATE);
  return ok;
}
