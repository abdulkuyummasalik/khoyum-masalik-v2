"use client";
import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "@/admin/lib/firestore";
import { db } from "@/lib/firebase-client";
import { AdminTable } from "@/admin/components/ui/AdminTable";
import { AdminModal } from "@/admin/components/ui/AdminModal";
import ElectricBorder from "@/admin/components/ElectricBorder";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { galleryProjects } from "@/admin/datas/gallery";

import { typedConfirm } from "@/admin/lib/typedConfirm";
export default function GalleryAdmin() {
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    src: "",
    alt: "",
    tags: "",
    slug: "",
    desc: "",
    tujuan: "",
    palet: "",
    potensi: ""
  });

  const fetchGallery = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "gallery"));
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setGallery(data);
    } catch (error) {
      console.error(error);
      toast.error("Gagal mengambil data galeri");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingId(item.id);
      setFormData({
        ...item,
        tags: item.tags?.join(", ") || "",
        desc: item.desc || "",
        tujuan: item.tujuan || "",
        palet: item.palet || "",
        potensi: item.potensi || ""
      });
    } else {
      setEditingId(null);
      setFormData({
        src: "", alt: "", tags: "", slug: "", desc: "", tujuan: "", palet: "", potensi: ""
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
    const { id: _id, ...rest } = formData;
    const payload = {
      ...rest,
      tags: formData.tags.split(",").map(t => t.trim()).filter(t => t)
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, "gallery", editingId), payload);
        toast.success("Item galeri berhasil diperbarui");
      } else {
        await addDoc(collection(db, "gallery"), payload);
        toast.success("Item galeri berhasil ditambahkan");
      }
      fetchGallery();
      handleCloseModal();
    } catch (error) {
      console.error(error);
      toast.error("Gagal menyimpan data");
    }
  };

  const handleDelete = (item) => {
    toast(`Apakah Anda yakin ingin menghapus gambar "${item.alt}"?`, {
      action: {
        label: 'Hapus',
        onClick: async () => {
          try {
            await deleteDoc(doc(db, "gallery", item.id));
            toast.success("Galeri berhasil dihapus");
            fetchGallery();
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
    typedConfirm("gallery", {
      description: "Seed HANYA untuk koleksi kosong: setiap entri ditambahkan sebagai dokumen baru, jadi data yang sudah ada akan terduplikasi. Jika koleksi sudah berisi data, batalkan dan edit lewat formulir.",
      action: {
        label: 'Mulai',
        onClick: async () => {
          try {
            for (const g of galleryProjects) {
              await addDoc(collection(db, "gallery"), {
                ...g,
                desc: "Visual ini dirancang untuk mengeksplorasi ritme, warna, dan komposisi yang bisa diterapkan pada landing page, hero section, maupun halaman kampanye khusus.",
                tujuan: "Fokus utama dari visual ini adalah menyampaikan kesan pertama yang kuat tanpa mengorbankan keterbacaan elemen utama seperti judul, tombol aksi, dan navigasi.",
                palet: "Kombinasi warna dipilih agar tetap kontras di mode gelap, namun tetap memberikan nuansa lembut dan modern ketika digunakan pada layout yang kaya ilustrasi.",
                potensi: "Visual ini dapat diterjemahkan menjadi hero section, banner kampanye, atau background interaktif yang bergerak halus ketika pengguna melakukan scroll."
              });
            }
            toast.success("Data berhasil di-seed!");
            fetchGallery();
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
      header: "Gambar",
      cell: (row) => (
        <div className="w-12 h-12 rounded-lg overflow-hidden border border-foreground/10 bg-foreground/5">
          {row.src ? <img src={row.src} alt={row.alt} className="w-full h-full object-cover" /> : null}
        </div>
      )
    },
    {
      header: "Nama/Alt",
      cell: (row) => <span className="font-medium">{row.alt}</span>
    },
    {
      header: "Tags",
      cell: (row) => (
        <div className="flex gap-1 flex-wrap">
          {row.tags?.map((t, i) => (
            <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-400/10 text-emerald-400">
              {t}
            </span>
          ))}
        </div>
      )
    },
    {
      header: "Slug",
      cell: (row) => <span className="text-foreground/70">{row.slug}</span>
    }
  ];

  return (
    <div className="p-4 sm:p-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-heading font-semibold">Manajemen Galeri</h2>
          <p className="text-sm text-foreground/60">Kelola gambar galeri Anda</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleSeed}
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
                <Plus className="w-4 h-4" /> Tambah Galeri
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
          data={gallery}
          keyExtractor={(row) => row.id}
          onEdit={handleOpenModal}
          onDelete={handleDelete}
        />
      )}

      {isModalOpen && (
        <AdminModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={editingId ? "Edit Galeri" : "Tambah Galeri"}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Nama / Alt</label>
              <input required type="text" value={formData.alt} onChange={e => setFormData({...formData, alt: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">URL Gambar (src)</label>
              <input required type="text" value={formData.src} onChange={e => setFormData({...formData, src: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Tags (pisahkan dengan koma)</label>
              <input type="text" value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" placeholder="UI/UX, Branding, dll" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Slug</label>
              <input required type="text" value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Deskripsi Utama</label>
              <textarea required rows={2} value={formData.desc} onChange={e => setFormData({...formData, desc: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Tujuan Visual</label>
              <textarea required rows={2} value={formData.tujuan} onChange={e => setFormData({...formData, tujuan: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Palet & Suasana</label>
              <textarea required rows={2} value={formData.palet} onChange={e => setFormData({...formData, palet: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
              <p className="text-[11px] text-foreground/50">Tulis kode hex warna (mis. #ff5a1f, #f2eee5) di dalam teks supaya swatch warna tampil di halaman detail.</p>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Potensi Penggunaan</label>
              <textarea required rows={2} value={formData.potensi} onChange={e => setFormData({...formData, potensi: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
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
