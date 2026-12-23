import type { Landing } from "@/lib/content";
import { SITE } from "@/lib/site";

export type Social = { key: "whatsapp" | "linkedin" | "github" | "instagram"; label: string; href: string };

/**
 * Satu sumber kebenaran untuk tautan sosial (tombol kontak, menu, dan JSON-LD `sameAs`).
 * Urutan: WhatsApp, LinkedIn, GitHub, Instagram. CMS (`settings/landing.social.*`, `cta.whatsappUrl`)
 * diprioritaskan; fallback ke konstanta SITE. Instagram diturunkan dari `hero.handle` bila belum diisi.
 */
export function resolveSocials(landing: Landing): Social[] {
  const handle = landing.hero?.handle?.replace(/^@/, "").trim();
  const list: (Social | null)[] = [
    landing.cta?.whatsappUrl ? { key: "whatsapp", label: "WhatsApp", href: landing.cta.whatsappUrl } : null,
    { key: "linkedin", label: "LinkedIn", href: landing.social?.linkedin || SITE.sameAs[1] },
    { key: "github", label: "GitHub", href: landing.social?.github || SITE.sameAs[0] },
    landing.social?.instagram || handle
      ? { key: "instagram", label: "Instagram", href: landing.social?.instagram || `https://www.instagram.com/${handle}/` }
      : null,
  ];
  return list.filter((s): s is Social => !!s);
}

/** URL untuk JSON-LD `sameAs` (tanpa WhatsApp). */
export const sameAsFrom = (socials: Social[]) => socials.filter((s) => s.key !== "whatsapp").map((s) => s.href);
