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
    const ids = existing[c] ?? [];
    const docs = fresh[c];
    const p: ResetProgress = { collection: c, status: "running", toDelete: ids.length, deleted: 0, toWrite: docs.length, written: 0 };
    onProgress({ ...p });
    try {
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
      p.status = "done";
    } catch (e) {
      p.status = "error";
      p.error = (e as { code?: string })?.code === "permission-denied" ? "Ditolak aturan Firestore (izin)." : "Gagal; coba ulang (aman diulang).";
    }
    onProgress({ ...p });
    results.push({ ...p });
  }
  return results;
}
