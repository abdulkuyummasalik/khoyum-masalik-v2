"use client";
import {
  collection, deleteDoc, doc, getDoc, getDocs, setDoc, writeBatch,
} from "firebase/firestore/lite";
import { db } from "@/lib/firebase-client";
import { auth } from "@/lib/firebase-auth";
import { MAX_BATCH, type AdminData, type Doc, type Op, type Row } from "./adapter";

// Tidak ada nilai undefined di Firestore.
const strip = (d: Doc): Doc => JSON.parse(JSON.stringify(d));

let timer: ReturnType<typeof setTimeout> | null = null;
let waiters: ((ok: boolean) => void)[] = [];

async function postRevalidate(): Promise<boolean> {
  try {
    const token = await auth?.currentUser?.getIdToken();
    if (!token) return false;
    const res = await fetch("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    return res.ok;
  } catch {
    return false;
  }
}

export const firestoreAdapter: AdminData = {
  async list(col) {
    const snap = await getDocs(collection(db, col));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Doc) }) as Row);
  },
  async get(path) {
    const snap = await getDoc(doc(db, path));
    return snap.exists() ? (snap.data() as Doc) : null;
  },
  async set(path, data, merge = true) {
    await setDoc(doc(db, path), strip(data), { merge });
  },
  async remove(path) {
    await deleteDoc(doc(db, path));
  },
  newId: (col) => doc(collection(db, col)).id,
  async commit(ops: Op[]) {
    if (ops.length > MAX_BATCH) throw new Error(`Batch melebihi ${MAX_BATCH} operasi`);
    if (!ops.length) return;
    const batch = writeBatch(db);
    for (const op of ops) {
      if (op.type === "set") batch.set(doc(db, op.path), strip(op.data), op.merge ? { merge: true } : {});
      else batch.delete(doc(db, op.path));
    }
    await batch.commit();
  },
  // Panggilan beruntun dalam 700 ms digabung menjadi satu permintaan (menghemat batas laju /api/revalidate).
  revalidate() {
    return new Promise<boolean>((resolve) => {
      waiters.push(resolve);
      if (timer) clearTimeout(timer);
      timer = setTimeout(async () => {
        timer = null;
        const ws = waiters;
        waiters = [];
        const ok = await postRevalidate();
        ws.forEach((w) => w(ok));
      }, 700);
    });
  },
  async status() {
    try {
      const token = await auth?.currentUser?.getIdToken();
      if (!token) return null;
      const res = await fetch("/api/admin/status", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) return null;
      const j = (await res.json()) as { adminEmailsConfigured: boolean; isAdmin: boolean };
      return { adminEmailsConfigured: j.adminEmailsConfigured, isAdmin: j.isAdmin };
    } catch {
      return null;
    }
  },
  email: () => auth?.currentUser?.email ?? null,
};
