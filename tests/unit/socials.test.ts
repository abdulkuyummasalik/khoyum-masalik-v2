import { describe, expect, it } from "vitest";
import { resolveSocials, sameAsFrom } from "@/lib/socials";

describe("resolveSocials", () => {
  it("urutan WhatsApp, LinkedIn, GitHub, Instagram dan fallback saat CMS kosong", () => {
    const s = resolveSocials({});
    expect(s.map((x) => x.key)).toEqual(["linkedin", "github"]);
    expect(s.every((x) => x.href.startsWith("https://"))).toBe(true);
  });
  it("Instagram diturunkan dari handle dan WhatsApp dari CMS", () => {
    const s = resolveSocials({ cta: { whatsappUrl: "https://wa.me/62812" }, hero: { handle: "@nama_ig" } } as never);
    expect(s.map((x) => x.key)).toEqual(["whatsapp", "linkedin", "github", "instagram"]);
    expect(s[3].href).toBe("https://www.instagram.com/nama_ig/");
  });
  it("sameAs tidak memuat WhatsApp", () => {
    const s = resolveSocials({ cta: { whatsappUrl: "https://wa.me/62812" } } as never);
    expect(sameAsFrom(s).some((h) => h.includes("wa.me"))).toBe(false);
  });
});
