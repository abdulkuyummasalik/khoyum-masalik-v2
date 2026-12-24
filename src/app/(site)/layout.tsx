import { Navbar } from "@/components/Navbar";
import { CommandPalette } from "@/components/effects/CommandPalette";
import { Preloader } from "@/components/effects/Preloader";
import { SiteEffects } from "@/components/effects/SiteEffects";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { getLanding, getSections, phoneFromWhatsapp } from "@/lib/content";
import { LIST_PAGES, listPageEnabled, menuItems, navLinks } from "@/lib/sections";
import { resolveSocials } from "@/lib/socials";
import { SITE } from "@/lib/site";
import { Toaster } from "sonner";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [landing, sectionsDoc] = await Promise.all([getLanding(), getSections()]);
  const menu = menuItems(sectionsDoc);
  const links = navLinks(sectionsDoc);
  const pages = LIST_PAGES.filter((p) => listPageEnabled(sectionsDoc, p.key)).map((p) => ({ key: p.key, label: p.name, path: p.path }));
  const email = landing.contact?.email || landing.hero?.email || SITE.email;
  const wa = landing.cta?.whatsappUrl;
  const socials = resolveSocials(landing);
  return (
    <>
      <Preloader />
      <SiteEffects analytics={landing.analytics?.enabled !== false} />
      <CommandPalette contact={{ email, socials: socials.map((s) => ({ label: s.label, href: s.href })) }} nav={{ sections: menu, pages }} />
      <Toaster theme="dark" position="top-center" />
      <MotionRoot />
      <Navbar contact={{ email, phone: phoneFromWhatsapp(wa), socials }} ctaHref="/#kontak" links={links} menu={menu} />
      {children}
    </>
  );
}
