import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { Toaster } from "sonner";
import AdminShell from "@/admin/AdminShell";
import AuthGate from "@/admin/AuthGate";

// Font heading admin (Outfit), dimuat hanya untuk rute /admin.
const outfit = Outfit({ subsets: ["latin"], display: "swap", variable: "--font-outfit" });

export const metadata: Metadata = {
  title: { absolute: "Admin" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`admin-root min-h-screen ${outfit.variable}`}>
      <Toaster theme="dark" position="bottom-right" />
      <AuthGate>
        <AdminShell>{children}</AdminShell>
      </AuthGate>
    </div>
  );
}
