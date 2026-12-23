import type { Metadata } from "next";
import { Toaster } from "sonner";
import AdminShell from "@/admin/AdminShell";
import AuthGate from "@/admin/AuthGate";

export const metadata: Metadata = {
  title: { absolute: "Admin" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-root min-h-screen">
      <Toaster theme="dark" position="top-center" richColors closeButton />
      <AuthGate>
        <AdminShell>{children}</AdminShell>
      </AuthGate>
    </div>
  );
}
