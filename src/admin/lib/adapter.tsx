"use client";
// Lapisan data admin. Semua komponen admin memakai `useAdminData()` (bukan Firestore langsung), sehingga
// bisa diganti adapter tiruan untuk pratinjau/pengujian tanpa menyentuh Firestore asli.
import { createContext, useContext } from "react";

export type Row = { id: string } & Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type Doc = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type Op = { type: "set"; path: string; data: Doc; merge?: boolean } | { type: "delete"; path: string };

export const MAX_BATCH = 400;

/**
 * Baris dari dokumen Firestore. `id` SELALU ID dokumen, ditaruh terakhir: data lama punya field `id` sendiri (angka 1, 2, 3)
 * yang kalau menimpa ID dokumen membuat hapus/ubah/reset mengenai path yang salah.
 */
export const rowOf = (id: string, data: Doc): Row => ({ ...data, id });

export interface AdminData {
  list(col: string): Promise<Row[]>;
  get(path: string): Promise<Doc | null>;
  set(path: string, data: Doc, merge?: boolean): Promise<void>;
  remove(path: string): Promise<void>;
  newId(col: string): string;
  /** Satu batch atomik (maks 400 operasi). */
  commit(ops: Op[]): Promise<void>;
  /** Segarkan situs publik. true bila berhasil (best effort, digabung bila dipanggil beruntun). */
  revalidate(): Promise<boolean>;
  /** Info server (ADMIN_EMAILS dsb.); null bila tidak bisa dibaca. */
  status(): Promise<{ adminEmailsConfigured: boolean; isAdmin: boolean } | null>;
  email(): string | null;
}

const Ctx = createContext<AdminData | null>(null);
export const AdminDataProvider = Ctx.Provider;

let realAdapter: AdminData | null = null;
export function useAdminData(): AdminData {
  const c = useContext(Ctx);
  if (c) return c;
  // Dimuat malas agar bundle Firestore tidak ikut ke tempat yang memakai adapter tiruan.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  realAdapter ??= (require("./firestore-adapter") as typeof import("./firestore-adapter")).firestoreAdapter;
  return realAdapter;
}
