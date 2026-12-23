import { ogResponse, OG_SIZE, OG_TYPE } from "@/lib/og";
import { NAMES } from "@/lib/site";

export const alt = `Galeri visual — ${NAMES.primary}`;
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 3600;

export default function Image() {
  return ogResponse({ kicker: "Galeri", title: "Galeri visual", subtitle: "Diagram sistem dan identitas visual" });
}
