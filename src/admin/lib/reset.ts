// Reset & isi ulang data. Hanya berbicara lewat AdminData (adapter), jadi bisa diuji dengan adapter tiruan.
import { buildFreshData, DATA_COLLECTIONS, type DataCollection, type FreshData } from "@/lib/fresh-data";
import { MAX_BATCH, type AdminData, type Op } from "./adapter";

export type ResetStatus = "pending" | "running" | "done" | "error";
export type ResetProgress = {
  collection: DataCollection;
  status: ResetStatus;
  toDelete: number;
  deleted: number;
  toWrite: number;
  written: number;
  error?: string;
};

export const chunk = <T,>(list: T[], size = MAX_BATCH): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
};

/** Jumlah dokumen yang ada sekarang per koleksi (baca saja). */
export async function countExisting(data: AdminData, cols: readonly DataCollection[] = DATA_COLLECTIONS): Promise<Record<string, string[]>> {
  const out: Record<string, string[]> = {};
  for (const c of cols) out[c] = (await data.list(c)).map((r) => r.id);
  return out;
}

/**
 * Hapus SEMUA dokumen di tiap koleksi lalu tulis ulang dari data bawaan (setDoc, ID deterministik, aman diulang).
 * Hapus dan tulis dibagi batch ≤ 400 operasi. Kegagalan satu koleksi tidak menghentikan koleksi lain.
 * Daftar dokumen dibaca ulang tepat sebelum menghapus (daftar dari dialog bisa usang), dan setelah menulis diperiksa:
 * dokumen di luar data bawaan yang masih tersisa dihapus lagi; bila tetap ada, koleksi dilaporkan gagal (bukan "berhasil").
 */
export async function runReset(
  data: AdminData,
  cols: readonly DataCollection[],
  existing: Record<string, string[]>,
  onProgress: (p: ResetProgress) => void,
  fresh: FreshData = buildFreshData(),
): Promise<ResetProgress[]> {
  const results: ResetProgress[] = [];
  for (const c of cols) {
    const docs = fresh[c];
    const keep = new Set(docs.map((d) => d.id));
    let ids = existing[c] ?? [];
    const p: ResetProgress = { collection: c, status: "running", toDelete: ids.length, deleted: 0, toWrite: docs.length, written: 0 };
    onProgress({ ...p });
    try {
      ids = [...new Set([...ids, ...(await data.list(c)).map((r) => r.id)])];
      p.toDelete = ids.length;
      for (const part of chunk(ids)) {
        await data.commit(part.map((id): Op => ({ type: "delete", path: `${c}/${id}` })));
        p.deleted += part.length;
        onProgress({ ...p });
      }
      const now = Date.now();
      for (const part of chunk(docs)) {
        await data.commit(part.map((d): Op => ({ type: "set", path: `${c}/${d.id}`, data: { ...d.data, updatedAt: now } })));
        p.written += part.length;
        onProgress({ ...p });
      }
      // Verifikasi: tidak boleh ada dokumen lama yang tersisa.
      for (let pass = 0; pass < 2; pass++) {
        const stale = (await data.list(c)).map((r) => r.id).filter((id) => !keep.has(id));
        if (!stale.length) break;
        p.toDelete += stale.length;
        for (const part of chunk(stale)) {
          await data.commit(part.map((id): Op => ({ type: "delete", path: `${c}/${id}` })));
          p.deleted += part.length;
        }
      }
      const left = (await data.list(c)).filter((r) => !keep.has(r.id)).length;
      if (left) throw Object.assign(new Error("stale"), { code: "stale", left });
      p.status = "done";
    } catch (e) {
      p.status = "error";
      const code = (e as { code?: string })?.code;
      p.error = code === "permission-denied" ? "Ditolak aturan Firestore (izin)."
        : code === "stale" ? `Masih ada ${(e as unknown as { left: number }).left} dokumen lama yang tidak bisa dihapus; hapus manual di Firebase Console.`
        : "Gagal; coba ulang (aman diulang).";
    }
    onProgress({ ...p });
    results.push({ ...p });
  }
  return results;
}
