"use client";
import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "@/admin/lib/firestore";
import { db } from "@/lib/firebase-client";
import { AdminTable } from "@/admin/components/ui/AdminTable";
import { AdminModal } from "@/admin/components/ui/AdminModal";
import ImageUpload from "@/admin/components/ui/ImageUpload";
import ElectricBorder from "@/admin/components/ElectricBorder";
import { toast } from "sonner";
import { Plus } from "lucide-react";

import { typedConfirm } from "@/admin/lib/typedConfirm";
export default function CertificatesAdmin() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    nama: "",
    slug: "",
    deskripsi: "",
    kategori: "",
    gambar: "",
    tanggal_didapatkan: "",
    tanggal_berakhir: ""
  });

  const fetchCertificates = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "certificates"));
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort by date acquired (descending) if needed, simple sort here:
      data.sort((a, b) => new Date(b.tanggal_didapatkan || 0) - new Date(a.tanggal_didapatkan || 0));
      setCertificates(data);
    } catch (error) {
      console.error(error);
      toast.error("Gagal mengambil data sertifikat");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingId(item.id);
      setFormData({
        nama: item.nama || "",
        slug: item.slug || "",
        deskripsi: item.deskripsi || "",
        kategori: item.kategori || "",
        gambar: item.gambar || "",
        tanggal_didapatkan: item.tanggal_didapatkan || "",
        tanggal_berakhir: item.tanggal_berakhir || ""
      });
    } else {
      setEditingId(null);
      setFormData({
        nama: "", slug: "", deskripsi: "", kategori: "", gambar: "", tanggal_didapatkan: "", tanggal_berakhir: ""
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData };

    try {
      if (editingId) {
        await updateDoc(doc(db, "certificates", editingId), payload);
        toast.success("Sertifikat berhasil diperbarui");
      } else {
        await addDoc(collection(db, "certificates"), payload);
        toast.success("Sertifikat berhasil ditambahkan");
      }
      fetchCertificates();
      handleCloseModal();
    } catch (error) {
      console.error(error);
      toast.error("Gagal menyimpan data");
    }
  };

  const handleDelete = (item) => {
    toast(`Apakah Anda yakin ingin menghapus sertifikat "${item.nama}"?`, {
      action: {
        label: 'Hapus',
        onClick: async () => {
          try {
            await deleteDoc(doc(db, "certificates", item.id));
            toast.success("Sertifikat berhasil dihapus");
            fetchCertificates();
          } catch (error) {
            console.error(error);
            toast.error("Gagal menghapus sertifikat");
          }
        }
      },
      cancel: {
        label: 'Batal'
      }
    });
  };

  const handleSeed = async () => {
    if (certificates.length > 0) {
      toast.error("Data sertifikat sudah ada! Hapus semua terlebih dahulu jika ingin re-seed.");
      return;
    }

    const toastId = toast.loading("Proses seeding data sertifikat...");

    const seedData = [
      {
        nama: "Front-End Web Developer",
        slug: "front-end-web-developer",
        deskripsi:
          "Sertifikasi Dicoding Academy yang mencakup pengembangan website interaktif menggunakan HTML, CSS, dan JavaScript sesuai praktik terbaik pengembangan web modern.",
        kategori: "Frontend Development",
        gambar:
          "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=800&auto=format&fit=crop",
        tanggal_didapatkan: "2026-02-11",
        tanggal_berakhir: "2029-02-11",
      },
      {
        nama: "Back-End Developer dengan JavaScript",
        slug: "back-end-developer-dengan-javascript",
        deskripsi:
          "Sertifikasi Dicoding Academy yang berfokus pada pengembangan REST API, Node.js, manajemen server, serta implementasi backend modern menggunakan JavaScript.",
        kategori: "Backend Development",
        gambar:
          "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=800&auto=format&fit=crop",
        tanggal_didapatkan: "2026-02-11",
        tanggal_berakhir: "2029-02-11",
      },
      {
        nama: "Cloud & Generative AI di AWS",
        slug: "cloud-generative-ai-aws",
        deskripsi:
          "Sertifikasi Dicoding Academy mengenai layanan AWS, konsep cloud computing, serta pemanfaatan Generative AI pada ekosistem Amazon Web Services.",
        kategori: "Cloud Computing",
        gambar:
          "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop",
        tanggal_didapatkan: "2026-01-12",
        tanggal_berakhir: "2029-01-12",
      },
      {
        nama: "Node.js Application Developer",
        slug: "nodejs-application-developer",
        deskripsi:
          "Sertifikasi Dicoding Academy yang membahas pengembangan aplikasi backend profesional menggunakan Node.js, Express, autentikasi, deployment, dan best practices.",
        kategori: "Backend Development",
        gambar:
          "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop",
        tanggal_didapatkan: "2026-06-23",
        tanggal_berakhir: "2029-06-23",
      },
      {
        nama: "React Web Developer Expert",
        slug: "react-web-developer-expert",
        deskripsi:
          "Sertifikasi Dicoding Academy tingkat expert yang mencakup pengembangan aplikasi React modern, state management, optimasi performa, testing, dan implementasi best practices.",
        kategori: "Frontend Development",
        gambar:
          "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=800&auto=format&fit=crop",
        tanggal_didapatkan: "2026-06-24",
        tanggal_berakhir: "2029-06-24",
      },
    ];
    try {
      const promises = seedData.map(item => addDoc(collection(db, "certificates"), item));
      await Promise.all(promises);
      toast.success("Seeding berhasil!", { id: toastId });
      fetchCertificates();
    } catch (error) {
      console.error(error);
      toast.error("Gagal melakukan seeding", { id: toastId });
    }
  };

  const getThumbnailUrl = (url) => {
    if (!url) return '';
    if (url.toLowerCase().endsWith('.pdf')) return url.replace(/\.pdf$/i, '.jpg');
    return url;
  };

  const columns = [
    {
      header: "Gambar",
      cell: (row) => (
        <div className="w-12 h-12 rounded-lg overflow-hidden border border-foreground/10 flex-shrink-0 bg-foreground/5">
          {row.gambar ? <img src={getThumbnailUrl(row.gambar)} alt={row.nama} className="w-full h-full object-cover" /> : null}
        </div>
      )
    },
    {
      header: "Nama Sertifikat",
      cell: (row) => (
        <div>
          <div className="font-medium">{row.nama}</div>
          <div className="text-[10px] text-foreground/50">{row.kategori}</div>
        </div>
      )
    },
    {
      header: "Tanggal",
      cell: (row) => (
        <div className="text-xs text-foreground/70">
          {row.tanggal_didapatkan ? new Date(row.tanggal_didapatkan).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) : "-"}
          {" "}&rarr;{" "}
          {row.tanggal_berakhir ? new Date(row.tanggal_berakhir).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) : "Selamanya"}
        </div>
      )
    }
  ];

  return (
    <div className="p-4 sm:p-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-heading font-semibold">Manajemen Sertifikat</h2>
          <p className="text-sm text-foreground/60">Kelola riwayat sertifikasi Anda</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => typedConfirm("certificates", { description: "Seed HANYA untuk koleksi kosong: setiap entri ditambahkan sebagai dokumen baru, jadi data yang sudah ada akan terduplikasi. Jika koleksi sudah berisi data, batalkan dan edit lewat formulir.", action: { onClick: handleSeed } })}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-foreground/5 text-foreground px-4 py-2 rounded-xl font-semibold hover:bg-foreground/10 transition-colors border border-foreground/10"
          >
            Seed Data
          </button>
          <div className="flex-1 sm:flex-none">
            <ElectricBorder color="#3b82f6" speed={1} chaos={0.12} style={{ borderRadius: 12, display: "block" }}>
              <button
                onClick={() => handleOpenModal()}
                className="w-full flex items-center justify-center gap-2 bg-sky-600/80 text-white px-4 py-2 rounded-xl font-semibold hover:bg-sky-500/90 transition-colors"
              >
                <Plus className="w-4 h-4" /> Tambah Sertifikat
              </button>
            </ElectricBorder>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="animate-pulse flex space-x-4">
          <div className="flex-1 space-y-6 py-1">
            <div className="h-2 bg-foreground/10 rounded"></div>
            <div className="h-2 bg-foreground/10 rounded"></div>
          </div>
        </div>
      ) : (
        <AdminTable
          columns={columns}
          data={certificates}
          keyExtractor={(row) => row.id}
          onEdit={handleOpenModal}
          onDelete={handleDelete}
        />
      )}

      {isModalOpen && (
        <AdminModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={editingId ? "Edit Sertifikat" : "Tambah Sertifikat"}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Nama Sertifikat</label>
              <input required type="text" value={formData.nama} onChange={e => setFormData({ ...formData, nama: e.target.value })} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Kategori</label>
              <input required type="text" value={formData.kategori} onChange={e => setFormData({ ...formData, kategori: e.target.value })} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" placeholder="Contoh: Web Development" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Gambar / Bukti Sertifikat</label>
              <ImageUpload
                value={formData.gambar}
                onChange={(val) => setFormData({ ...formData, gambar: val })}
                moduleName="sertifikat"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-foreground/70">Tanggal Didapatkan</label>
                <input type="date" value={formData.tanggal_didapatkan} onChange={e => setFormData({ ...formData, tanggal_didapatkan: e.target.value })} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-foreground/70">Tanggal Berakhir (Kosongkan jika seumur hidup)</label>
                <input type="date" value={formData.tanggal_berakhir} onChange={e => setFormData({ ...formData, tanggal_berakhir: e.target.value })} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Slug (Untuk URL)</label>
              <input required type="text" value={formData.slug} onChange={e => setFormData({ ...formData, slug: e.target.value })} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Deskripsi Singkat</label>
              <textarea required rows={3} value={formData.deskripsi} onChange={e => setFormData({ ...formData, deskripsi: e.target.value })} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>

            <div className="pt-4 flex justify-end gap-3">
              <button type="button" onClick={handleCloseModal} className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-foreground/5">Batal</button>
              <ElectricBorder color="#3b82f6" speed={1} chaos={0.12} style={{ borderRadius: 8, display: "inline-block" }}>
                <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-sky-600/80 text-white hover:bg-sky-500/90">Simpan</button>
              </ElectricBorder>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
