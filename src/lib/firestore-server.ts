import "server-only";

// Pembaca Firestore (REST, read-only) untuk server component. Hanya GET; tidak pernah menulis.
// Hasil di-cache Next (ISR) selama REVALIDATE detik. Jika gagal, mengembalikan data kosong
// (halaman tetap ter-render, build tidak patah).

const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "portfolio-khoyum-masalik";
// FIRESTORE_BASE_URL (server-only) hanya untuk pengujian e2e dengan server tiruan; produksi memakai Firestore asli.
const BASE = process.env.FIRESTORE_BASE_URL || `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
export const REVALIDATE = 300;
/** Tag cache semua pembacaan Firestore; dipakai /api/revalidate untuk menyegarkan situs setelah admin menyimpan. */
export const FIRESTORE_TAG = "firestore";

type FsValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  nullValue?: null;
  arrayValue?: { values?: FsValue[] };
  mapValue?: { fields?: Record<string, FsValue> };
};
type FsDoc = { name: string; fields?: Record<string, FsValue>; createTime?: string; updateTime?: string };

export function parseValue(v: FsValue | undefined): unknown {
  if (!v) return null;
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.timestampValue !== undefined) return v.timestampValue;
  if (v.arrayValue) return (v.arrayValue.values ?? []).map(parseValue);
  if (v.mapValue) {
    const o: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v.mapValue.fields ?? {})) o[k] = parseValue(val);
    return o;
  }
  return null;
}

function parseDoc<T>(d: FsDoc): T & { id: string } {
  const data: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(d.fields ?? {})) data[k] = parseValue(v);
  // `id` terakhir: data lama punya field `id` sendiri (angka) yang tidak boleh menimpa ID dokumen.
  return { ...data, ...(d.updateTime ? { updateTime: d.updateTime } : {}), id: d.name.split("/").pop() as string } as T & { id: string };
}

/**
 * GET JSON dari Firestore REST. Timeout 8 dtk berlaku juga saat membaca body, jadi pembacaan JSON harus ada di dalam
 * try/catch (bila tidak, timeout melempar error saat render). Satu kali retry untuk gangguan jaringan sesaat;
 * gagal total mengembalikan null (halaman memakai fallback).
 */
async function get<T>(path: string): Promise<T | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(`${BASE}/${path}`, {
        next: { revalidate: REVALIDATE, tags: [FIRESTORE_TAG] },
        signal: AbortSignal.timeout(8000),
      });
      if (res.status === 404) return null;
      if (res.ok) return (await res.json()) as T;
    } catch {
      /* coba lagi */
    }
  }
  return null;
}

export async function getCollection<T = Record<string, unknown>>(name: string, pageSize = 100) {
  const json = await get<{ documents?: FsDoc[] }>(`${name}?pageSize=${pageSize}`);
  return (json?.documents ?? []).map((d) => parseDoc<T>(d));
}

export async function getDocument<T = Record<string, unknown>>(path: string) {
  const json = await get<FsDoc>(path);
  return json ? parseDoc<T>(json) : null;
}
