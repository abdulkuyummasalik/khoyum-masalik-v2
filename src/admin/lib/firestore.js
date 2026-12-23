// Pembungkus firebase/firestore/lite untuk admin: semua penulisan (add/set/update/delete) memicu
// revalidasi halaman publik (best effort, debounce) setelah berhasil. Tidak pernah menggagalkan penulisan.
import * as fs from "firebase/firestore/lite";
import { auth } from "@/lib/firebase-auth";

export * from "firebase/firestore/lite";

let timer = null;
async function revalidatePublic() {
  try {
    const token = await auth.currentUser?.getIdToken();
    if (!token) return;
    await fetch("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
  } catch {
    /* best effort */
  }
}
function schedule() {
  clearTimeout(timer);
  timer = setTimeout(revalidatePublic, 1200);
}
const wrap = (fn) => async (...args) => {
  const result = await fn(...args);
  schedule();
  return result;
};

export const addDoc = wrap(fs.addDoc);
export const setDoc = wrap(fs.setDoc);
export const updateDoc = wrap(fs.updateDoc);
export const deleteDoc = wrap(fs.deleteDoc);
