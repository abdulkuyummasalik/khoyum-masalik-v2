// Verifikasi BACA-SAJA: membandingkan isi Firestore dengan data bawaan proyek (buildFreshData).
// Hanya jalan lewat `npm run verify:live` (butuh .env berisi kunci publik Firebase). Tidak pernah menulis ke Firestore
// dan tidak mencetak nilai rahasia.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { buildFreshData, DATA_COLLECTIONS } from "@/lib/fresh-data";

const LIVE = process.env.LIVE_VERIFY === "1";
const env = (): Record<string, string> =>
  Object.fromEntries(
    fs.readFileSync(".env", "utf8").split(/\r?\n/).filter((l) => l && !l.startsWith("#") && l.includes("=")).map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")];
    }),
  );

type FsVal = Record<string, unknown>;
const dec = (v: FsVal): unknown => {
  if ("stringValue" in v) return v.stringValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("arrayValue" in v) return ((v.arrayValue as { values?: FsVal[] }).values ?? []).map(dec);
  if ("mapValue" in v) return Object.fromEntries(Object.entries((v.mapValue as { fields?: Record<string, FsVal> }).fields ?? {}).map(([k, x]) => [k, dec(x)]));
  return null;
};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

describe.skipIf(!LIVE)("Firestore live = data proyek (baca-saja)", () => {
  const e = env();
  const pid = e.NEXT_PUBLIC_FIREBASE_PROJECT_ID || e.VITE_FIREBASE_PROJECT_ID;
  const key = e.NEXT_PUBLIC_FIREBASE_API_KEY || e.VITE_FIREBASE_API_KEY;
  const fresh = buildFreshData();

  for (const c of DATA_COLLECTIONS) {
    it(c, async () => {
      const res = await fetch(`https://firestore.googleapis.com/v1/projects/${pid}/databases/(default)/documents/${c}?pageSize=500&key=${key}`);
      const j = (await res.json()) as { documents?: { name: string; fields?: Record<string, FsVal> }[] };
      const live = new Map((j.documents ?? []).map((d) => [d.name.split("/").pop() as string, dec({ mapValue: { fields: d.fields ?? {} } }) as Record<string, unknown>]));
      const want = new Map(fresh[c].map((d) => [d.id, d.data]));
      const missing = [...want.keys()].filter((id) => !live.has(id));
      const extra = [...live.keys()].filter((id) => !want.has(id));
      const diff: string[] = [];
      for (const [id, data] of want) {
        const got = live.get(id);
        if (!got) continue;
        for (const k of Object.keys(data)) if (!same(got[k], data[k])) diff.push(`${id}.${k}`);
      }
      if (missing.length || extra.length || diff.length) {
        console.log(`[${c}] hilang: ${missing.join(", ") || "-"} | berlebih: ${extra.join(", ") || "-"} | field berbeda: ${diff.join(", ") || "-"}`);
      }
      expect({ missing, extra }, `${c}: dokumen hilang/berlebih`).toEqual({ missing: [], extra: [] });
      // Field berbeda boleh (mis. Anda mengubah isi lewat admin); dilaporkan lewat log di atas, tidak menggagalkan.
    });
  }
});
