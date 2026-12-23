import { Navbar } from "@/components/Navbar";
import { CommandPalette } from "@/components/effects/CommandPalette";
import { Preloader } from "@/components/effects/Preloader";
import { SiteEffects } from "@/components/effects/SiteEffects";
import { SmoothScroll } from "@/components/SmoothScroll";
import { getLanding, phoneFromWhatsapp } from "@/lib/content";
import { resolveSocials } from "@/lib/socials";
import { SITE } from "@/lib/site";
import { Toaster } from "sonner";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const landing = await getLanding();
  const email = landing.contact?.email || landing.hero?.email || SITE.email;
  const wa = landing.cta?.whatsappUrl;
  const socials = resolveSocials(landing);
  return (
    <>
      <Preloader />
      <SiteEffects />
      <CommandPalette contact={{ email, socials: socials.map((s) => ({ label: s.label, href: s.href })) }} />
      <Toaster theme="dark" position="top-center" />
      <SmoothScroll />
      <Navbar contact={{ email, phone: phoneFromWhatsapp(wa), socials }} ctaHref="/#kontak" />
      {children}
    </>
  );
}
