import { ogResponse, OG_SIZE, OG_TYPE } from "@/lib/og";
import { NAMES } from "@/lib/site";

export const alt = `Tulisan dan catatan — ${NAMES.primary}`;
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 3600;

export default function Image() {
  return ogResponse({ kicker: "Blog", title: "Tulisan & catatan", subtitle: "IBM Maximo, backend, dan web engineering" });
}
