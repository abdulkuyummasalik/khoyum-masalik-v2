// Host kanonik dan host lama yang harus dialihkan permanen ke domain utama. Murni (dipakai next.config.ts dan tes).
import { SITE_URL } from "./site";

export const CANONICAL_HOST = new URL(SITE_URL).host;

/** Host lain yang pernah/bisa mengarah ke proyek ini. Semua dialihkan ke CANONICAL_HOST dengan path dan query yang sama. */
export const LEGACY_HOSTS = [
  "abdulkuyummasalik.my.id", // tanpa www
  "khoyummasalik.vercel.app",
  "khoyummasalik.my.id",
  "www.khoyummasalik.my.id",
] as const;

export type HostRedirect = {
  source: string;
  has: { type: "host"; value: string }[];
  destination: string;
  permanent: true;
};

/** Aturan redirect Next.js. `permanent: true` → HTTP 308 (diperlakukan Google sama seperti 301). Query ikut terbawa otomatis. */
export const hostRedirects = (hosts: readonly string[] = LEGACY_HOSTS): HostRedirect[] =>
  hosts
    .filter((h) => h !== CANONICAL_HOST)
    .map((h) => ({ source: "/:path*", has: [{ type: "host" as const, value: h }], destination: `${SITE_URL}/:path*`, permanent: true as const }));

/** Apakah host (dari header Host) harus dialihkan? */
export const isLegacyHost = (host: string | null | undefined): boolean =>
  !!host && (LEGACY_HOSTS as readonly string[]).includes(host.toLowerCase().replace(/:\d+$/, ""));
