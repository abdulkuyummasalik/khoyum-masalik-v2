"use client";
import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "@/admin/lib/firestore";
import ImageUpload from "@/admin/components/ui/ImageUpload";
import { db } from "@/lib/firebase-client";
import { AdminTable } from "@/admin/components/ui/AdminTable";
import { AdminModal } from "@/admin/components/ui/AdminModal";
import ElectricBorder from "@/admin/components/ElectricBorder";
import { toast } from "sonner";
import { Plus, Briefcase, GraduationCap } from "lucide-react";
import { timelineData as staticTimeline } from "@/admin/datas/experienceEducation";

import { typedConfirm } from "@/admin/lib/typedConfirm";
import { cleanUrl } from "@/admin/lib/clean";
export default function ExperienceAdmin() {
  const [experiences, setExperiences] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    type: "experience",
    role: "",
    company: "",
    period: "",
    description: "",
    skills: "",
    link: "",
    logo: "",
    orderId: ""
  });

  useEffect(() => {
    fetchExperiences();
  }, []);

  const fetchExperiences = async () => {
    try {
      // Not ordering by query yet since we want to handle the lack of an index. We sort in memory.
      const querySnapshot = await getDocs(collection(db, "experience"));
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // Assuming no strict order, but we can reverse it so newest first
      data.reverse();
      setExperiences(data);
    } catch (error) {
      toast.error("Gagal mengambil data pengalaman: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingId(item.id);
      setFormData({
        type: item.type,
        role: item.role,
        company: item.company,
        period: item.period,
        description: item.description,
        skills: item.skills ? item.skills.join(", ") : "",
        link: cleanUrl(item.link),
        logo: item.logo || "",
        orderId: item.orderId ?? ""
      });
    } else {
      setEditingId(null);
      setFormData({
        type: "experience",
        role: "",
        company: "",
        period: "",
        description: "",
        skills: "",
        link: "",
        logo: "",
        orderId: ""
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
    try {
      const payload = {
        ...formData,
        link: cleanUrl(formData.link),
        skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
        orderId: formData.orderId === "" ? null : Number(formData.orderId)
      };

      if (editingId) {
        await updateDoc(doc(db, "experience", editingId), payload);
        toast.success("Data berhasil diperbarui");
      } else {
        await addDoc(collection(db, "experience"), { ...payload, createdAt: Date.now() });
        toast.success("Data berhasil ditambahkan");
      }
      fetchExperiences();
      handleCloseModal();
    } catch (error) {
      toast.error("Terjadi kesalahan: " + error.message);
    }
  };

  const handleDelete = (item) => {
    toast(`Apakah Anda yakin ingin menghapus "${item.role}"?`, {
      action: {
        label: 'Hapus',
        onClick: async () => {
          try {
            await deleteDoc(doc(db, "experience", item.id));
            toast.success("Data berhasil dihapus");
            fetchExperiences();
          } catch (error) {
            toast.error("Terjadi kesalahan: " + error.message);
          }
        }
      },
      cancel: { label: 'Batal' }
    });
  };

  const handleSeed = () => {
    typedConfirm("experience", {
      description: "Seed HANYA untuk koleksi kosong: setiap entri ditambahkan sebagai dokumen baru, jadi data yang sudah ada akan terduplikasi. Jika koleksi sudah berisi data, batalkan dan edit lewat formulir.",
      action: {
        label: 'Mulai',
        onClick: async () => {
          try {
            for (const t of staticTimeline) {
              await addDoc(collection(db, "experience"), {
                orderId: t.id,
                type: t.type,
                role: t.role,
                company: t.company,
                period: t.period,
                description: t.description,
                skills: t.skills,
                link: t.link,
                logo: t.logo || "",
                createdAt: Date.now()
              });
            }
            toast.success("Data berhasil di-seed!");
            fetchExperiences();
          } catch (error) {
            toast.error("Gagal seed: " + error.message);
          }
        }
      },
      cancel: { label: 'Batal' }
    });
  };

  const columns = [
    {
      header: "Tipe & Posisi",
      accessor: (item) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-foreground/5 border border-foreground/10">
            {item.type === 'experience' ? <Briefcase className="w-5 h-5 text-sky-400" /> : <GraduationCap className="w-5 h-5 text-fuchsia-400" />}
          </div>
          <div>
            <div className="font-medium text-foreground">{item.role}</div>
            <div className="text-xs text-foreground/60">{item.company}</div>
          </div>
        </div>
      ),
    },
    {
      header: "Periode",
      accessor: (item) => (
        <span className="text-sm text-foreground/80">{item.period}</span>
      ),
    },
    {
      header: "Keahlian",
      accessor: (item) => (
        <div className="flex flex-wrap gap-1">
          {item.skills?.slice(0, 3).map((s, i) => (
             <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-foreground/10 text-foreground/70">{s}</span>
          ))}
          {item.skills?.length > 3 && <span className="text-[10px] px-2 py-0.5 rounded bg-foreground/10 text-foreground/70">+{item.skills.length - 3}</span>}
        </div>
      ),
    }
  ];

  return (
    <div className="p-4 sm:p-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-heading font-semibold">Pengalaman & Pendidikan</h2>
          <p className="text-sm text-foreground/60">Kelola riwayat karir dan pendidikan</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleSeed}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-foreground/5 text-foreground px-4 py-2 rounded-xl font-semibold hover:bg-foreground/10 transition-colors border border-foreground/10"
          >
            Seed Data
          </button>
          <div className="flex-1 sm:flex-none">
            <ElectricBorder color="#0ea5e9" speed={1} chaos={0.12} style={{ borderRadius: 12, display: "block" }}>
              <button
                onClick={() => handleOpenModal()}
                className="w-full flex items-center justify-center gap-2 bg-sky-500/80 text-white px-4 py-2 rounded-xl font-semibold hover:bg-sky-400 transition-colors"
              >
                <Plus className="w-4 h-4" /> Tambah Data
              </button>
            </ElectricBorder>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8 opacity-50">Memuat data...</div>
      ) : (
        <AdminTable
          data={experiences}
          columns={columns}
          onEdit={handleOpenModal}
          onDelete={handleDelete}
        />
      )}

      <AdminModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingId ? "Edit Data" : "Tambah Data"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Tipe Riwayat</label>
            <select
              required
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm text-foreground"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            >
              <option value="experience">Pengalaman Kerja (Experience)</option>
              <option value="education">Pendidikan (Education)</option>
            </select>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground/70">Posisi / Jurusan</label>
              <input
                required
                className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground/70">Perusahaan / Sekolah</label>
              <input
                required
                className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              />
            </div>
          </div>
          
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Periode (contoh: Jan 2024 - Sekarang)</label>
            <input
              required
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.period}
              onChange={(e) => setFormData({ ...formData, period: e.target.value })}
            />
          </div>
          
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Deskripsi Singkat</label>
            <textarea
              required
              rows={3}
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Keahlian (pisahkan dengan koma)</label>
            <input
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.skills}
              placeholder="React, Node.js, Go"
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Urutan Tampil (angka kecil tampil lebih dulu; isi di semua entri)</label>
            <input
              type="number"
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.orderId}
              placeholder="1"
              onChange={(e) => setFormData({ ...formData, orderId: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Logo Instansi (Opsional)</label>
            <ImageUpload
              value={formData.logo}
              onChange={(val) => setFormData({ ...formData, logo: val })}
              moduleName="pengalaman"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Link URL (Opsional)</label>
            <input
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.link}
              onChange={(e) => setFormData({ ...formData, link: e.target.value })}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={handleCloseModal} className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-foreground/5">Batal</button>
            <ElectricBorder color="#0ea5e9" speed={1} chaos={0.12} style={{ borderRadius: 8, display: "inline-block" }}>
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-sky-500/80 text-white hover:bg-sky-400">Simpan</button>
            </ElectricBorder>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
