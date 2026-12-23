import { ogResponse, OG_SIZE, OG_TYPE } from "@/lib/og";
import { NAMES } from "@/lib/site";

export const alt = `Semua proyek — ${NAMES.primary}`;
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 3600;

export default function Image() {
  return ogResponse({ kicker: "Portofolio", title: "Semua proyek", subtitle: "Aplikasi web, backend, dan sistem enterprise" });
}
