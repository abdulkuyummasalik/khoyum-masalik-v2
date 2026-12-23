"use client";
import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "@/admin/lib/firestore";
import { db } from "@/lib/firebase-client";
import { AdminTable } from "@/admin/components/ui/AdminTable";
import { AdminModal } from "@/admin/components/ui/AdminModal";
import ElectricBorder from "@/admin/components/ElectricBorder";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { LucideIcon } from "@/admin/components/DynamicIcon";
import { servicesData } from "@/admin/datas/services";

import { typedConfirm } from "@/admin/lib/typedConfirm";
export default function ServicesAdmin() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    icon: "",
    title: "",
    number: "",
    desc: "",
    chips: "",
    bg: "",
    accent: "",
    glow: "",
    chipColor: ""
  });

  const fetchServices = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "services"));
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setServices(data);
    } catch (error) {
      console.error(error);
      toast.error("Gagal mengambil data layanan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingId(item.id);
      setFormData({
        ...item,
        chips: item.chips?.join(", ") || ""
      });
    } else {
      setEditingId(null);
      setFormData({
        icon: "Code2", title: "", number: "01", desc: "", chips: "", 
        bg: "linear-gradient(135deg, #050d1c 0%, #091628 55%, #050d1c 100%)", 
        accent: "rgba(59,130,246,0.22)", glow: "#3b82f6", chipColor: "rgba(59,130,246,0.15)"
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
    const payload = {
      ...formData,
      chips: formData.chips.split(",").map(t => t.trim()).filter(t => t)
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, "services", editingId), payload);
        toast.success("Layanan berhasil diperbarui");
      } else {
        await addDoc(collection(db, "services"), payload);
        toast.success("Layanan berhasil ditambahkan");
      }
      fetchServices();
      handleCloseModal();
    } catch (error) {
      console.error(error);
      toast.error("Gagal menyimpan data");
    }
  };

  const handleDelete = (item) => {
    toast(`Apakah Anda yakin ingin menghapus layanan "${item.title}"?`, {
      action: {
        label: 'Hapus',
        onClick: async () => {
          try {
            await deleteDoc(doc(db, "services", item.id));
            toast.success("Layanan berhasil dihapus");
            fetchServices();
          } catch (error) {
            toast.error("Terjadi kesalahan: " + error.message);
          }
        }
      },
      cancel: {
        label: 'Batal'
      }
    });
  };

  const handleSeed = () => {
    typedConfirm("services", {
      description: "Seed HANYA untuk koleksi kosong: setiap entri ditambahkan sebagai dokumen baru, jadi data yang sudah ada akan terduplikasi. Jika koleksi sudah berisi data, batalkan dan edit lewat formulir.",
      action: {
        label: 'Mulai',
        onClick: async () => {
          try {
            for (const s of servicesData) {
              await addDoc(collection(db, "services"), {
                title: s.title,
                number: s.number,
                desc: s.desc,
                chips: s.chips,
                bg: s.bg,
                accent: s.accent,
                glow: s.glow,
                chipColor: s.chipColor,
                icon: s.icon
              });
            }
            toast.success("Data berhasil di-seed!");
            fetchServices();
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
      header: "Ikon",
      cell: (row) => {
        return <LucideIcon name={row.icon} className="w-5 h-5" style={{ color: row.glow }} />;
      }
    },
    {
      header: "Judul",
      cell: (row) => <span className="font-medium">{row.title}</span>
    },
    {
      header: "Nomor",
      cell: (row) => <span className="text-foreground/70">{row.number}</span>
    }
  ];

  return (
    <div className="p-4 sm:p-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-heading font-semibold">Manajemen Layanan</h2>
          <p className="text-sm text-foreground/60">Kelola penawaran layanan Anda</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleSeed}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-foreground/5 text-foreground px-4 py-2 rounded-xl font-semibold hover:bg-foreground/10 transition-colors border border-foreground/10"
          >
            Seed Data
          </button>
          <div className="flex-1 sm:flex-none">
            <ElectricBorder color="#f59e0b" speed={1} chaos={0.12} style={{ borderRadius: 12, display: "block" }}>
              <button
                onClick={() => handleOpenModal()}
                className="w-full flex items-center justify-center gap-2 bg-amber-500/80 text-white px-4 py-2 rounded-xl font-semibold hover:bg-amber-400/90 transition-colors"
              >
                <Plus className="w-4 h-4" /> Tambah Layanan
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
          data={services}
          keyExtractor={(row) => row.id}
          onEdit={handleOpenModal}
          onDelete={handleDelete}
        />
      )}

      {isModalOpen && (
        <AdminModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={editingId ? "Edit Layanan" : "Tambah Layanan"}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-foreground/70">Judul Layanan</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">Nomor (Cth: 01)</label>
                  <input required type="text" value={formData.number} onChange={e => setFormData({...formData, number: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">Ikon (Lucide)</label>
                  <input required type="text" value={formData.icon} onChange={e => setFormData({...formData, icon: e.target.value})} placeholder="Code2, Rocket" className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Deskripsi Singkat</label>
              <textarea required value={formData.desc} onChange={e => setFormData({...formData, desc: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm h-20 resize-none" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Chips (pisahkan dengan koma)</label>
              <input type="text" value={formData.chips} onChange={e => setFormData({...formData, chips: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" placeholder="React, Node.js, dll" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-foreground/70">Gradient BG (CSS)</label>
                <input type="text" value={formData.bg} onChange={e => setFormData({...formData, bg: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-foreground/70">Aksen Warna (rgba)</label>
                <input type="text" value={formData.accent} onChange={e => setFormData({...formData, accent: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-foreground/70">Warna Glow (hex)</label>
                <input type="text" value={formData.glow} onChange={e => setFormData({...formData, glow: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-foreground/70">Warna Chip (rgba)</label>
                <input type="text" value={formData.chipColor} onChange={e => setFormData({...formData, chipColor: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-3">
              <button type="button" onClick={handleCloseModal} className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-foreground/5">Batal</button>
              <ElectricBorder color="#f59e0b" speed={1} chaos={0.12} style={{ borderRadius: 8, display: "inline-block" }}>
                <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-amber-500/80 text-white hover:bg-amber-400/90">Simpan</button>
              </ElectricBorder>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
