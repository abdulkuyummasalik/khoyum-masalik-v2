import {
  Award, Briefcase, Database, FileText, FolderKanban, GraduationCap, Images, Layers, LayoutDashboard, MessageSquareQuote, UserRound, Wrench,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon; exact?: boolean; hidden?: boolean };
export type NavGroup = { title: string; items: NavItem[] };

export const DATA_TOOLS_ENABLED = process.env.NEXT_PUBLIC_ENABLE_DATA_TOOLS === "true";

export const NAV: NavGroup[] = [
  { title: "Ringkasan", items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true }] },
  {
    title: "Situs",
    items: [
      { label: "Section beranda", href: "/admin/sections", icon: Layers },
      { label: "Profil & Situs", href: "/admin/profil", icon: UserRound },
    ],
  },
  {
    title: "Konten",
    items: [
      { label: "Proyek", href: "/admin/projects", icon: FolderKanban },
      { label: "Tulisan", href: "/admin/blog", icon: FileText },
      { label: "Galeri", href: "/admin/gallery", icon: Images },
      { label: "Testimoni", href: "/admin/testimonials", icon: MessageSquareQuote },
      { label: "Layanan", href: "/admin/services", icon: Briefcase },
      { label: "Sertifikat", href: "/admin/certificates", icon: Award },
      { label: "Pengalaman", href: "/admin/experience", icon: GraduationCap },
      { label: "Keahlian", href: "/admin/skills", icon: Wrench },
    ],
  },
  { title: "Sistem", items: [{ label: "Data", href: "/admin/data", icon: Database, hidden: !DATA_TOOLS_ENABLED }] },
];

export const NAV_ITEMS = NAV.flatMap((g) => g.items);
export const titleFor = (pathname: string) =>
  NAV_ITEMS.find((i) => (i.exact ? pathname === i.href : pathname === i.href || pathname.startsWith(`${i.href}/`)))?.label ?? "Admin";
