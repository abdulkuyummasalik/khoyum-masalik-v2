"use client";
import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "@/admin/lib/firestore";
import { db } from "@/lib/firebase-client";
import { AdminTable } from "@/admin/components/ui/AdminTable";
import { AdminModal } from "@/admin/components/ui/AdminModal";
import ImageUpload from "@/admin/components/ui/ImageUpload";
import ElectricBorder from "@/admin/components/ElectricBorder";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { featuredProjects } from "@/admin/datas/projects";

import { typedConfirm } from "@/admin/lib/typedConfirm";
import { cleanUrl } from "@/admin/lib/clean";

const EMPTY_RESULTS = () => [{ n: "", l: "" }, { n: "", l: "" }, { n: "", l: "" }];
export default function ProjectsAdmin() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    image: "",
    gallery: [],
    tags: "",
    liveUrl: "",
    repoUrl: "",
    category: "",
    slug: "",
    overview: "",
    techDesc: "",
    roles: "",
    year: "",
    role: "",
    challenge: "",
    solution: "",
    results: EMPTY_RESULTS()
  });

  const fetchProjects = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "projects"));
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProjects(data);
    } catch (error) {
      console.error(error);
      toast.error("Gagal mengambil data proyek");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleOpenModal = (project = null) => {
    if (project) {
      setEditingId(project.id);
      setFormData({
        ...project,
        gallery: project.gallery || [],
        tags: project.tags?.join(", ") || "",
        roles: project.roles?.join("\n") || "",
        liveUrl: cleanUrl(project.liveUrl),
        repoUrl: cleanUrl(project.repoUrl),
        year: project.year ?? "",
        role: project.role || "",
        challenge: project.challenge || "",
        solution: project.solution || "",
        results: [...(project.results || []), ...EMPTY_RESULTS()].slice(0, 3).map((r) => ({ n: r?.n ?? "", l: r?.l ?? "" })),
        overview: project.overview || "",
        techDesc: project.techDesc || ""
      });
    } else {
      setEditingId(null);
      setFormData({
        title: "", description: "", image: "", gallery: [], tags: "", liveUrl: "", repoUrl: "", category: "", slug: "", overview: "", techDesc: "", roles: "",
        year: "", role: "", challenge: "", solution: "", results: EMPTY_RESULTS()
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
    // id tidak ikut disimpan sebagai field; updateDoc hanya mengubah field yang ada di payload.
    const { id: _id, results, year, ...rest } = formData;
    const yearText = String(year ?? "").trim();
    const payload = {
      ...rest,
      tags: formData.tags.split(",").map(t => t.trim()).filter(t => t),
      roles: (Array.isArray(formData.roles) ? formData.roles.join("\n") : formData.roles).split("\n").map(t => t.trim()).filter(t => t),
      overview: (Array.isArray(formData.overview) ? formData.overview.join("\n\n") : formData.overview).split("\n\n").map(t => t.trim()).filter(t => t),
      liveUrl: cleanUrl(formData.liveUrl),
      repoUrl: cleanUrl(formData.repoUrl),
      year: /^\d{4}$/.test(yearText) ? Number(yearText) : yearText,
      results: results.map((r) => ({ n: r.n.trim(), l: r.l.trim() })).filter((r) => r.n && r.l)
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, "projects", editingId), payload);
        toast.success("Proyek berhasil diperbarui");
      } else {
        await addDoc(collection(db, "projects"), payload);
        toast.success("Proyek berhasil ditambahkan");
      }
      fetchProjects();
      handleCloseModal();
    } catch (error) {
      console.error(error);
      toast.error("Gagal menyimpan data");
    }
  };

  const handleDelete = (item) => {
    toast(`Apakah Anda yakin ingin menghapus proyek "${item.title}"?`, {
      action: {
        label: 'Hapus',
        onClick: async () => {
          try {
            await deleteDoc(doc(db, "projects", item.id));
            toast.success("Proyek berhasil dihapus");
            fetchProjects();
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
    typedConfirm("projects", {
      description: "Seed HANYA untuk koleksi kosong: setiap entri ditambahkan sebagai dokumen baru, jadi data yang sudah ada akan terduplikasi. Jika koleksi sudah berisi data, batalkan dan edit lewat formulir.",
      action: {
        label: 'Mulai',
        onClick: async () => {
          try {
            for (const p of featuredProjects) {
              await addDoc(collection(db, "projects"), {
                ...p,
                overview: ["Proyek ini dirancang sebagai studi kasus untuk menampilkan bagaimana sebuah antarmuka modern dapat membantu pengguna berinteraksi dengan data secara nyaman, terstruktur, dan efisien di berbagai ukuran layar.", "Fokus utama berada pada pengalaman pengguna, kecepatan render, serta konsistensi visual antara bagian publik dan dashboard internal."],
                techDesc: "Setiap teknologi dipilih agar mudah dirawat, mendukung pengembangan jangka panjang, dan nyaman untuk kolaborasi dengan developer lain.",
                roles: ["Perancangan struktur layout dan komponen UI.", "Implementasi state dan alur interaksi utama.", "Optimasi performa untuk halaman dengan konten dinamis.", "Penyesuaian tampilan responsif di berbagai perangkat."]
              });
            }
            toast.success("Data berhasil di-seed!");
            fetchProjects();
          } catch (error) {
            toast.error("Gagal seed: " + error.message);
          }
        }
      },
      cancel: { label: 'Batal' }
    });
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
        <div className="w-12 h-12 rounded-lg overflow-hidden border border-foreground/10 bg-foreground/5 flex-shrink-0">
          {row.image ? <img src={getThumbnailUrl(row.image)} alt={row.title} className="w-full h-full object-cover" /> : null}
        </div>
      )
    },
    {
      header: "Judul",
      cell: (row) => <span className="font-medium">{row.title}</span>
    },
    {
      header: "Kategori",
      cell: (row) => <span className="text-foreground/70">{row.category}</span>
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
    }
  ];

  return (
    <div className="p-4 sm:p-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-heading font-semibold">Manajemen Proyek</h2>
          <p className="text-sm text-foreground/60">Kelola semua portofolio proyek Anda</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleSeed}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-foreground/5 text-foreground px-4 py-2 rounded-xl font-semibold hover:bg-foreground/10 transition-colors border border-foreground/10"
          >
            Seed Data
          </button>
          <div className="flex-1 sm:flex-none">
            <ElectricBorder color="#10b981" speed={1} chaos={0.12} style={{ borderRadius: 12, display: "block" }}>
              <button
                onClick={() => handleOpenModal()}
                className="w-full flex items-center justify-center gap-2 bg-emerald-500/80 text-white px-4 py-2 rounded-xl font-semibold hover:bg-emerald-400 transition-colors"
              >
                <Plus className="w-4 h-4" /> Tambah Proyek
              </button>
            </ElectricBorder>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="animate-pulse flex space-x-4">
          <div className="flex-1 space-y-6 py-1">
            <div className="h-2 bg-foreground/10 rounded"></div>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-4">
                <div className="h-2 bg-foreground/10 rounded col-span-2"></div>
                <div className="h-2 bg-foreground/10 rounded col-span-1"></div>
              </div>
              <div className="h-2 bg-foreground/10 rounded"></div>
            </div>
          </div>
        </div>
      ) : (
        <AdminTable
          columns={columns}
          data={projects}
          keyExtractor={(row) => row.id}
          onEdit={handleOpenModal}
          onDelete={handleDelete}
        />
      )}

      {isModalOpen && (
        <AdminModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={editingId ? "Edit Proyek" : "Tambah Proyek"}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-foreground/70">Judul</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-foreground/70">Slug</label>
                <input required type="text" value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
              </div>
            </div>
            
            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Deskripsi</label>
              <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm h-24 resize-none" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Gambar Utama (Thumbnail/Banner)</label>
              <ImageUpload 
                value={formData.image}
                onChange={(val) => setFormData({...formData, image: val})}
                moduleName="proyek"
              />
            </div>

            <div className="space-y-2 border border-foreground/10 p-4 rounded-xl bg-foreground/5">
              <label className="text-xs font-semibold text-foreground/90 block mb-2">Galeri Proyek (Opsional - Multi Foto)</label>
              {formData.gallery.map((url, i) => (
                <div key={i} className="flex gap-3 items-start bg-background/50 p-3 rounded-lg border border-foreground/10">
                  <div className="flex-1">
                    <ImageUpload 
                      value={url}
                      onChange={(val) => {
                        const newG = [...formData.gallery];
                        newG[i] = val;
                        setFormData({...formData, gallery: newG});
                      }}
                      moduleName="proyek"
                    />
                  </div>
                  <button 
                    type="button" 
                    onClick={() => {
                      const newG = [...formData.gallery];
                      newG.splice(i, 1);
                      setFormData({...formData, gallery: newG});
                    }}
                    className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors flex-shrink-0"
                    title="Hapus foto galeri ini"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button 
                type="button"
                onClick={() => setFormData({...formData, gallery: [...formData.gallery, ""]})}
                className="w-full py-3 border border-dashed border-foreground/20 rounded-lg text-sm text-foreground/60 hover:text-foreground/90 hover:bg-foreground/5 hover:border-foreground/40 transition-colors flex items-center justify-center gap-2 mt-2 font-medium"
              >
                <Plus className="w-4 h-4" /> Tambah Foto Galeri
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Tags (pisahkan dengan koma)</label>
              <input type="text" value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" placeholder="React, Node.js, dll" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Gambaran Umum (Enter 2x untuk paragraf baru)</label>
              <textarea value={Array.isArray(formData.overview) ? formData.overview.join("\n\n") : formData.overview} onChange={e => setFormData({...formData, overview: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm h-24 resize-none" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Deskripsi Teknologi</label>
              <textarea value={formData.techDesc} onChange={e => setFormData({...formData, techDesc: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm h-16 resize-none" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Tanggung Jawab (satu per baris)</label>
              <textarea value={Array.isArray(formData.roles) ? formData.roles.join("\n") : formData.roles} onChange={e => setFormData({...formData, roles: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm h-16 resize-none" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-foreground/70">Kategori</label>
                <input required type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-foreground/70">Live URL</label>
                <input type="text" value={formData.liveUrl} onChange={e => setFormData({...formData, liveUrl: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-foreground/70">Repo URL</label>
                <input type="text" value={formData.repoUrl} onChange={e => setFormData({...formData, repoUrl: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-foreground/70">Tahun (Opsional)</label>
                <input type="text" inputMode="numeric" value={formData.year} onChange={e => setFormData({...formData, year: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" placeholder="2026" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-foreground/70">Peran Anda (Opsional)</label>
                <input type="text" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" placeholder="Fullstack Developer" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Tantangan (Opsional, tampil di halaman studi kasus)</label>
              <textarea rows={3} value={formData.challenge} onChange={e => setFormData({...formData, challenge: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Solusi (Opsional)</label>
              <textarea rows={3} value={formData.solution} onChange={e => setFormData({...formData, solution: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>

            <div className="space-y-2 border border-foreground/10 p-4 rounded-xl bg-foreground/5">
              <label className="text-xs font-semibold text-foreground/90 block">Hasil (Opsional, maks 3 angka + label)</label>
              {formData.results.map((r, i) => (
                <div key={i} className="grid grid-cols-3 gap-3">
                  <input type="text" value={r.n} onChange={e => { const next = formData.results.map((x, j) => j === i ? { ...x, n: e.target.value } : x); setFormData({...formData, results: next}); }} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" placeholder="Angka, mis. 40%" />
                  <input type="text" value={r.l} onChange={e => { const next = formData.results.map((x, j) => j === i ? { ...x, l: e.target.value } : x); setFormData({...formData, results: next}); }} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm col-span-2" placeholder="Label, mis. waktu proses lebih cepat" />
                </div>
              ))}
              <p className="text-[11px] text-foreground/50">Baris yang angka atau labelnya kosong tidak disimpan.</p>
            </div>

            <div className="pt-4 flex justify-end gap-3">
              <button type="button" onClick={handleCloseModal} className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-foreground/5">Batal</button>
              <ElectricBorder color="#10b981" speed={1} chaos={0.12} style={{ borderRadius: 8, display: "inline-block" }}>
                <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-500/80 text-white hover:bg-emerald-400">Simpan</button>
              </ElectricBorder>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
