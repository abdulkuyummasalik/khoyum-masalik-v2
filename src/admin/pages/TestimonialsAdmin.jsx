"use client";
import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "@/admin/lib/firestore";
import { db } from "@/lib/firebase-client";
import { AdminTable } from "@/admin/components/ui/AdminTable";
import { AdminModal } from "@/admin/components/ui/AdminModal";
import ElectricBorder from "@/admin/components/ElectricBorder";
import { toast } from "sonner";
import { Plus, Star } from "lucide-react";
import { testimonials as staticTestimonials } from "@/admin/datas/testimonials";

import { typedConfirm } from "@/admin/lib/typedConfirm";
export default function TestimonialsAdmin() {
  const [testimonials, setTestimonials] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    role: "",
    quote: "",
    avatar: "",
    rating: 5
  });

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "testimonials"));
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTestimonials(data);
    } catch (error) {
      toast.error("Gagal mengambil data testimoni: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (testimoni = null) => {
    if (testimoni) {
      setEditingId(testimoni.id);
      setFormData({
        name: testimoni.name,
        role: testimoni.role,
        quote: testimoni.quote,
        avatar: testimoni.avatar,
        rating: testimoni.rating
      });
    } else {
      setEditingId(null);
      setFormData({
        name: "",
        role: "",
        quote: "",
        avatar: "",
        rating: 5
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
        rating: Number(formData.rating)
      };

      if (editingId) {
        await updateDoc(doc(db, "testimonials", editingId), payload);
        toast.success("Testimoni berhasil diperbarui");
      } else {
        await addDoc(collection(db, "testimonials"), payload);
        toast.success("Testimoni berhasil ditambahkan");
      }
      fetchTestimonials();
      handleCloseModal();
    } catch (error) {
      toast.error("Terjadi kesalahan: " + error.message);
    }
  };

  const handleDelete = (item) => {
    toast(`Apakah Anda yakin ingin menghapus testimoni dari "${item.name}"?`, {
      action: {
        label: 'Hapus',
        onClick: async () => {
          try {
            await deleteDoc(doc(db, "testimonials", item.id));
            toast.success("Testimoni berhasil dihapus");
            fetchTestimonials();
          } catch (error) {
            toast.error("Terjadi kesalahan: " + error.message);
          }
        }
      },
      cancel: { label: 'Batal' }
    });
  };

  const handleSeed = () => {
    typedConfirm("testimonials", {
      description: "Seed HANYA untuk koleksi kosong: setiap entri ditambahkan sebagai dokumen baru, jadi data yang sudah ada akan terduplikasi. Jika koleksi sudah berisi data, batalkan dan edit lewat formulir.",
      action: {
        label: 'Mulai',
        onClick: async () => {
          try {
            for (const t of staticTestimonials) {
              await addDoc(collection(db, "testimonials"), {
                name: t.name,
                role: t.role,
                quote: t.quote,
                avatar: t.avatar,
                rating: t.rating
              });
            }
            toast.success("Data berhasil di-seed!");
            fetchTestimonials();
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
      header: "Klien",
      accessor: (item) => (
        <div className="flex items-center gap-3">
          <img src={item.avatar} alt={item.name} className="w-10 h-10 rounded-full object-cover border border-foreground/10" />
          <div>
            <div className="font-medium text-foreground">{item.name}</div>
            <div className="text-xs text-foreground/60">{item.role}</div>
          </div>
        </div>
      ),
    },
    {
      header: "Kutipan",
      accessor: (item) => (
        <p className="max-w-xs truncate text-foreground/80">"{item.quote}"</p>
      ),
    },
    {
      header: "Rating",
      accessor: (item) => (
        <div className="flex items-center gap-1">
          <span className="text-sm font-medium">{item.rating}</span>
          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
        </div>
      ),
    }
  ];

  return (
    <div className="p-4 sm:p-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-heading font-semibold">Manajemen Testimoni</h2>
          <p className="text-sm text-foreground/60">Kelola ulasan klien Anda</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleSeed}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-foreground/5 text-foreground px-4 py-2 rounded-xl font-semibold hover:bg-foreground/10 transition-colors border border-foreground/10"
          >
            Seed Data
          </button>
          <div className="flex-1 sm:flex-none">
            <ElectricBorder color="#ec4899" speed={1} chaos={0.12} style={{ borderRadius: 12, display: "block" }}>
              <button
                onClick={() => handleOpenModal()}
                className="w-full flex items-center justify-center gap-2 bg-pink-500/80 text-white px-4 py-2 rounded-xl font-semibold hover:bg-pink-400 transition-colors"
              >
                <Plus className="w-4 h-4" /> Tambah Testimoni
              </button>
            </ElectricBorder>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8 opacity-50">Memuat data...</div>
      ) : (
        <AdminTable
          data={testimonials}
          columns={columns}
          onEdit={handleOpenModal}
          onDelete={handleDelete}
        />
      )}

      <AdminModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingId ? "Edit Testimoni" : "Tambah Testimoni"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground/70">Nama Klien</label>
              <input
                required
                className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground/70">Peran / Jabatan (Role)</label>
              <input
                required
                className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              />
            </div>
          </div>
          
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Kutipan (Quote)</label>
            <textarea
              required
              rows={3}
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.quote}
              onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">URL Avatar / Foto Klien</label>
            <input
              required
              type="url"
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.avatar}
              onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Rating (1-5)</label>
            <input
              required
              type="number"
              min="1"
              max="5"
              step="0.1"
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.rating}
              onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={handleCloseModal} className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-foreground/5">Batal</button>
            <ElectricBorder color="#ec4899" speed={1} chaos={0.12} style={{ borderRadius: 8, display: "inline-block" }}>
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-pink-500/80 text-white hover:bg-pink-400">Simpan</button>
            </ElectricBorder>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
