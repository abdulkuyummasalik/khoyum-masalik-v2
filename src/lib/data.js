// Lapisan data publik: cache in-memory + dedupe request agar komponen yang meminta
// koleksi sama tidak fetch ganda. Query dibatasi (limit / where slug) bila memungkinkan.
import { collection, doc, getDoc, getDocs, query, where, limit } from "firebase/firestore/lite";
import { db } from "./firebase";

const TTL_MS = 5 * 60 * 1000;
const cache = new Map(); // key -> { at, promise }

function cached(key, loader) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.promise;
  const promise = loader().catch((err) => {
    cache.delete(key); // jangan cache kegagalan
    throw err;
  });
  cache.set(key, { at: Date.now(), promise });
  return promise;
}

const mapDocs = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

// Seluruh koleksi, atau paling banyak `max` dokumen. Selalu mengembalikan array baru.
export async function getCollection(name, { max } = {}) {
  const full = cache.get(`col:${name}:all`);
  if (max && full && Date.now() - full.at < TTL_MS) {
    return (await full.promise).slice(0, max);
  }
  const key = `col:${name}:${max || "all"}`;
  const rows = await cached(key, async () =>
    mapDocs(await getDocs(max ? query(collection(db, name), limit(max)) : collection(db, name))),
  );
  return [...rows];
}

// Satu dokumen berdasarkan field slug (query where + limit 1). null jika tidak ada.
export async function getBySlug(name, slug) {
  if (!slug) return null;
  const row = await cached(`slug:${name}:${slug}`, async () => {
    const rows = mapDocs(
      await getDocs(query(collection(db, name), where("slug", "==", slug), limit(1))),
    );
    return rows[0] || null;
  });
  return row ? { ...row } : null;
}

// Dokumen tunggal berdasarkan path (mis. "about", "data"). null jika tidak ada.
export async function getDocData(...path) {
  const data = await cached(`doc:${path.join("/")}`, async () => {
    const snap = await getDoc(doc(db, ...path));
    return snap.exists() ? snap.data() : null;
  });
  return data ? { ...data } : null;
}
