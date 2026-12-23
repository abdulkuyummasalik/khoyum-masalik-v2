"use client";
import { useState, useEffect } from "react";
import { collection, getDocs, deleteDoc, doc, setDoc, addDoc } from "@/admin/lib/firestore";
import { db } from "@/lib/firebase-client";
import ElectricBorder from "@/admin/components/ElectricBorder";
import { toast } from "sonner";
import { Clock, Database, Trash2, Folder, Image as ImageIcon, Box, FileText, AlertTriangle } from "lucide-react";

import { galleryProjects } from "@/admin/datas/gallery";
import { featuredProjects } from "@/admin/datas/projects";
import { servicesData } from "@/admin/datas/services";
import { posts as blogPosts } from "@/admin/datas/blog";
import { testimonials } from "@/admin/datas/testimonials";
import { timelineData } from "@/admin/datas/experienceEducation";
import { skillsData } from "@/admin/datas/skills";
import { NAV_ITEMS } from "@/admin/datas/nav";
import { footerNav, footerBio } from "@/admin/datas/footer";
import { seoConfig } from "@/admin/datas/seo";
import { aboutData } from "@/admin/datas/about";
import { landingData } from "@/admin/datas/landing";

import { typedConfirm } from "@/admin/lib/typedConfirm";
const SEED_ENABLED = process.env.NEXT_PUBLIC_ENABLE_SEED === "true";

export default function AdminDashboard() {
  const [time, setTime] = useState(new Date());
  const [stats, setStats] = useState({
    projects: 0,
    gallery: 0,
    services: 0,
    blog: 0
  });
  const [loading, setLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState("");
  const [showResetModal, setShowResetModal] = useState(false);

  // Live Clock
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch Stats
  const fetchStats = async () => {
    try {
      const [projSnap, galSnap, srvSnap, blgSnap] = await Promise.all([
        getDocs(collection(db, "projects")),
        getDocs(collection(db, "gallery")),
        getDocs(collection(db, "services")),
        getDocs(collection(db, "blog"))
      ]);
      setStats({
        projects: projSnap.size,
        gallery: galSnap.size,
        services: srvSnap.size,
        blog: blgSnap.size
      });
    } catch (error) {
      console.error("Gagal memuat statistik", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Helpers
  const clearCollection = async (collectionName) => {
    try {
      const snap = await getDocs(collection(db, collectionName));
      for (const d of snap.docs) {
        await deleteDoc(doc(db, collectionName, d.id));
      }
    } catch (e) {
      console.error(`Gagal membersihkan koleksi ${collectionName}:`, e);
      throw e;
    }
  };

  const handleSeedAll = async () => {
    toast("Mulai Seed Data Massal...", { duration: 2000 });
    try {
      // 1. Projects
      await clearCollection("projects");
      for (const p of featuredProjects) {
        await addDoc(collection(db, "projects"), p);
      }

      // 2. Gallery
      await clearCollection("gallery");
      for (const g of galleryProjects) {
        await addDoc(collection(db, "gallery"), g);
      }

      // 3. Services
      await clearCollection("services");
      for (const s of servicesData) {
        await addDoc(collection(db, "services"), s);
      }

      // 4. Blog
      await clearCollection("blog");
      for (const b of blogPosts) {
        await addDoc(collection(db, "blog"), b);
      }

      // 5. Testimonials
      await clearCollection("testimonials");
      for (const t of testimonials) await addDoc(collection(db, "testimonials"), t);

      // 6. Experience
      await clearCollection("experience");
      for (const e of timelineData) {
        await addDoc(collection(db, "experience"), e);
      }

      // 7. Skills
      await clearCollection("skills");
      await setDoc(doc(db, "skills", "data"), skillsData);

      // 8. Settings
      await clearCollection("settings");
      await setDoc(doc(db, "settings", "nav"), { items: NAV_ITEMS });
      await setDoc(doc(db, "settings", "footer"), { nav: footerNav, bio: footerBio });
      await setDoc(doc(db, "settings", "seo"), seoConfig);
      await setDoc(doc(db, "settings", "landing"), landingData);

      // 9. About
      await clearCollection("about");
      await setDoc(doc(db, "about", "data"), aboutData);

      toast.success("Berhasil melakukan seed semua data koleksi!");
      fetchStats();
    } catch (e) {
      toast.error("Gagal melakukan seed: " + e.message);
    }
  };

  const executeReset = async () => {
    if (resetConfirmText !== "RESET SEMUA") {
      toast.error("Teks konfirmasi tidak sesuai.");
      return;
    }

    setIsResetting(true);
    toast("Menghapus semua data koleksi...");
    try {
      await Promise.all([
        clearCollection("projects"),
        clearCollection("gallery"),
        clearCollection("services"),
        clearCollection("blog"),
        clearCollection("testimonials"),
        clearCollection("experience"),
        clearCollection("skills"),
        clearCollection("about"),
        clearCollection("settings")
      ]);
      toast.success("Berhasil menghapus seluruh data!");
      setResetConfirmText("");
      setShowResetModal(false);
      fetchStats();
    } catch (error) {
      toast.error("Gagal menghapus data: " + error.message);
    } finally {
      setIsResetting(false);
    }
  };

  const statCards = [
    { label: "Total Proyek", count: stats.projects, icon: Folder, color: "text-blue-400", bg: "bg-blue-400/10" },
    { label: "Total Galeri", count: stats.gallery, icon: ImageIcon, color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { label: "Total Layanan", count: stats.services, icon: Box, color: "text-purple-400", bg: "bg-purple-400/10" },
    { label: "Total Artikel", count: stats.blog, icon: FileText, color: "text-amber-400", bg: "bg-amber-400/10" },
  ];

  return (
    <div className="p-4 sm:p-0 space-y-8">
      {/* Hero Section */}
      <div className="bg-foreground/[0.02] border border-foreground/10 p-6 sm:p-10 rounded-3xl relative overflow-hidden flex flex-col sm:flex-row justify-between items-center sm:items-start gap-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none translate-y-1/3 -translate-x-1/3" />

        <div className="relative z-10 space-y-2 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground">Selamat Datang di Dasbor</h1>
          <p className="text-sm sm:text-base text-foreground/60 max-w-lg">Kelola seluruh konten portofolio Anda dari satu tempat. Sistem sudah menggunakan arsitektur dinamis secara penuh (Data-Driven).</p>
        </div>

        <div className="relative z-10 flex flex-col items-center sm:items-end justify-center min-w-[140px]">
          <div className="flex items-center gap-2 text-foreground/50 mb-1">
            <Clock className="w-4 h-4" />
            <span className="text-xs uppercase tracking-wider font-semibold">Waktu Lokal</span>
          </div>
          <div className="text-3xl sm:text-4xl font-heading font-bold tracking-tight text-foreground">
            {time.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </div>
          <div className="text-xs text-foreground/60 mt-1">
            {time.toLocaleDateString("id-ID", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-foreground/[0.02] border border-foreground/10 p-5 rounded-2xl flex flex-col gap-4">
              <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${card.bg} ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm text-foreground/60 font-medium mb-1">{card.label}</p>
                {loading ? (
                  <div className="h-8 w-16 bg-foreground/10 rounded animate-pulse" />
                ) : (
                  <h3 className="text-2xl sm:text-3xl font-bold font-heading">{card.count}</h3>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Danger & Global Actions Zone */}
      <div className="mt-12 bg-red-500/5 border border-red-500/10 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-400" /> Manajemen Data Global
            </h3>
            <p className="text-sm text-foreground/60 max-w-xl mt-2">
              {SEED_ENABLED ? "Seed massal MENIMPA seluruh koleksi dengan data contoh (hanya aktif karena NEXT_PUBLIC_ENABLE_SEED=true). " : "Seed massal dinonaktifkan (set NEXT_PUBLIC_ENABLE_SEED=true untuk mengaktifkan). "}Gunakan Reset untuk menghapus seluruh data secara permanen.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            {SEED_ENABLED && (
            <ElectricBorder color="#10b981" speed={1} chaos={0.12} style={{ borderRadius: 12 }}>
              <button
                onClick={() => typedConfirm("SEED SEMUA", { description: "PERINGATAN: seed massal MENGHAPUS lalu MENIMPA seluruh koleksi (proyek, galeri, layanan, blog, testimoni, pengalaman, skills, settings, about) dengan DATA CONTOH statis. Semua konten asli akan hilang. Jangan jalankan di produksi.", action: { onClick: handleSeedAll } })}
                className="w-full flex items-center justify-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 border border-emerald-500/20 px-6 py-3 rounded-xl font-semibold transition-colors"
              >
                <Database className="w-4 h-4" /> Seed Semua Data
              </button>
            </ElectricBorder>
            )}

            <button
              onClick={() => setShowResetModal(true)}
              className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 px-6 py-3 rounded-xl font-semibold transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Reset Semua Data
            </button>
          </div>
        </div>
      </div>

      {/* Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#111111] border border-foreground/10 w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-red-500/10 text-red-500 flex items-center justify-center rounded-full">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground mb-2">Peringatan Kritis!</h2>
                <p className="text-sm text-foreground/70">
                  Anda akan menghapus SEMUA data secara permanen (Proyek, Galeri, Layanan, Artikel, Testimoni, Pengalaman, Keahlian). Tindakan ini tidak dapat dibatalkan.
                </p>
              </div>
              <div className="w-full pt-4">
                <label className="text-xs font-medium text-foreground/60 block text-left mb-2">
                  Ketik <strong>RESET SEMUA</strong> untuk mengonfirmasi:
                </label>
                <input
                  type="text"
                  value={resetConfirmText}
                  onChange={(e) => setResetConfirmText(e.target.value)}
                  className="w-full bg-foreground/5 border border-red-500/30 rounded-xl p-3 text-sm focus:border-red-500 outline-none transition-colors"
                  placeholder="RESET SEMUA"
                />
              </div>
              <div className="flex gap-3 w-full pt-4">
                <button
                  onClick={() => setShowResetModal(false)}
                  className="flex-1 bg-foreground/10 hover:bg-foreground/20 text-foreground py-2.5 rounded-xl font-medium transition-colors text-sm"
                >
                  Batal
                </button>
                <button
                  onClick={executeReset}
                  disabled={isResetting || resetConfirmText !== "RESET SEMUA"}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-xl font-medium transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isResetting ? "Menghapus..." : "Ya, Hapus Semua"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
