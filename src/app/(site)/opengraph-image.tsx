import { ogResponse, OG_SIZE, OG_TYPE } from "@/lib/og";
import { NAMES, SITE } from "@/lib/site";

export const alt = `${NAMES.primary} (${NAMES.display}): ${SITE.jobTitleFull} di Bogor`;
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 3600;

export default function Image() {
  return ogResponse({ kicker: "Portofolio · Bogor, Indonesia", title: NAMES.primary, subtitle: SITE.jobTitleFull });
}
