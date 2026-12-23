"use client";
// Kerangka dashboard admin (sidebar + header). Pindahan dari legacy layouts/AdminLayout.jsx;
// react-router diganti next/link + next/navigation. Tampilan tidak diubah.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { useState } from "react";
import { toast } from "sonner";
import { Folder, Image as ImageIcon, Box, LogOut, Menu, X, FileText, MessageSquare, User, Code2, GraduationCap, Settings, Home, Award } from "lucide-react";
import { auth } from "@/lib/firebase-auth";
import { TypeToConfirmHost } from "@/admin/components/ui/TypeToConfirm";

const navItems = [
  { label: "Dashboard", icon: Home, path: "/admin", exact: true },
  { label: "Proyek", icon: Folder, path: "/admin/projects" },
  { label: "Galeri", icon: ImageIcon, path: "/admin/gallery" },
  { label: "Layanan", icon: Box, path: "/admin/services" },
  { label: "Blog", icon: FileText, path: "/admin/blog" },
  { label: "Testimoni", icon: MessageSquare, path: "/admin/testimonials" },
  { label: "Tentang", icon: User, path: "/admin/about" },
  { label: "Keahlian", icon: Code2, path: "/admin/skills" },
  { label: "Pengalaman", icon: GraduationCap, path: "/admin/experience" },
  { label: "Sertifikat", icon: Award, path: "/admin/certificates" },
  { label: "Pengaturan", icon: Settings, path: "/admin/settings" },
];

export default function AdminShell({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Berhasil logout");
      router.push("/login");
    } catch (error) {
      console.error(error);
      toast.error("Gagal logout");
    }
  };

  const isActiveItem = (item) => (item.exact ? pathname === item.path : pathname.startsWith(item.path));

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden">
      {/* Background Decor (mirip dengan portofolio) */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(900px 600px at 10% 0%, rgba(56,189,248,0.18), transparent 60%), radial-gradient(900px 600px at 90% 100%, rgba(129,140,248,0.20), transparent 60%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-25"
          style={{
            background:
              "repeating-linear-gradient(0deg, rgba(148,163,184,0.08) 0px, rgba(148,163,184,0.08) 1px, transparent 1px, transparent 26px), repeating-linear-gradient(90deg, rgba(148,163,184,0.06) 0px, rgba(148,163,184,0.06) 1px, transparent 1px, transparent 26px)",
            maskImage: "radial-gradient(100% 100% at 50% 50%, black, transparent 70%)",
          }}
        />
      </div>

      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-20 md:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 transform ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} md:relative md:translate-x-0 w-64 flex-shrink-0 flex flex-col border-r border-foreground/10 bg-background/80 md:bg-foreground/[0.02] backdrop-blur-3xl z-30 transition-transform duration-300 ease-in-out`}>
        <div className="p-6 border-b border-foreground/10 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-foreground/25">
              <img src="/km.png" alt="Admin" width={40} height={40} className="w-full h-full object-cover" />
            </div>
            <div>
              <h2 className="font-heading font-semibold text-sm">Admin Panel</h2>
              <p className="text-xs text-foreground/50">Khoyum Masalik</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup menu"
            className="md:hidden text-foreground/50 hover:text-foreground"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = isActiveItem(item);
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-foreground/10 text-foreground border border-foreground/5 shadow-sm"
                    : "text-foreground/60 hover:bg-foreground/5 hover:text-foreground"
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? "text-emerald-400" : ""}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-foreground/10">
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-400/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content (root layout sudah punya <main>, jadi di sini <div>) */}
      <div className="flex-1 flex flex-col z-10 overflow-hidden relative">
        <header className="h-16 flex items-center justify-between px-4 sm:px-8 border-b border-foreground/10 bg-foreground/[0.02] backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Buka menu"
              className="md:hidden p-2 -ml-2 text-foreground/50 hover:text-foreground rounded-lg hover:bg-foreground/5"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="font-heading font-semibold text-lg hidden sm:block">
              {navItems.find(isActiveItem)?.label || "Dashboard"}
            </p>
          </div>
          <Link href="/" className="text-xs font-medium text-emerald-400 hover:text-emerald-300">
            Lihat Web Publik →
          </Link>
        </header>

        <div className="flex-1 overflow-auto p-4 sm:p-8">
          {children}
          <TypeToConfirmHost />
        </div>
      </div>
    </div>
  );
}
