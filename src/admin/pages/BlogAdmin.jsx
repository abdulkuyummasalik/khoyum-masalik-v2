"use client";
import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "@/admin/lib/firestore";
import { db } from "@/lib/firebase-client";
import { AdminTable } from "@/admin/components/ui/AdminTable";
import { AdminModal } from "@/admin/components/ui/AdminModal";
import ElectricBorder from "@/admin/components/ElectricBorder";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { posts as staticBlogs } from "@/admin/datas/blog";

import { typedConfirm } from "@/admin/lib/typedConfirm";
import { cleanUrl } from "@/admin/lib/clean";
export default function BlogAdmin() {
  const [blogs, setBlogs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    title: "",
    excerpt: "",
    image: "",
    date: "",
    tags: "",
    readTime: "",
    url: "",
    slug: "",
    author: "",
    content: ""
  });

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "blog"));
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setBlogs(data);
    } catch (error) {
      toast.error("Gagal mengambil data blog: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (blog = null) => {
    if (blog) {
      setEditingId(blog.id);
      setFormData({
        title: blog.title,
        excerpt: blog.excerpt,
        image: blog.image,
        date: blog.date,
        tags: Array.isArray(blog.tags) ? blog.tags.join(", ") : blog.tags,
        readTime: blog.readTime,
        url: cleanUrl(blog.url),
        slug: blog.slug,
        author: blog.author || "",
        content: Array.isArray(blog.content) ? blog.content.join("\n\n") : (blog.content || "")
      });
    } else {
      setEditingId(null);
      setFormData({
        title: "",
        excerpt: "",
        image: "",
        date: "",
        tags: "",
        readTime: "",
        url: "",
        slug: "",
        author: "",
        content: ""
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
        url: cleanUrl(formData.url),
        author: formData.author.trim(),
        tags: formData.tags.split(",").map(t => t.trim()).filter(t => t !== ""),
        content: formData.content.split("\n\n").map(t => t.trim()).filter(t => t !== "")
      };

      if (editingId) {
        await updateDoc(doc(db, "blog", editingId), payload);
        toast.success("Blog berhasil diperbarui");
      } else {
        await addDoc(collection(db, "blog"), payload);
        toast.success("Blog berhasil ditambahkan");
      }
      fetchBlogs();
      handleCloseModal();
    } catch (error) {
      toast.error("Terjadi kesalahan: " + error.message);
    }
  };

  const handleDelete = (item) => {
    toast(`Apakah Anda yakin ingin menghapus blog "${item.title}"?`, {
      action: {
        label: 'Hapus',
        onClick: async () => {
          try {
            await deleteDoc(doc(db, "blog", item.id));
            toast.success("Blog berhasil dihapus");
            fetchBlogs();
          } catch (error) {
            toast.error("Terjadi kesalahan: " + error.message);
          }
        }
      },
      cancel: { label: 'Batal' }
    });
  };

  const handleSeed = () => {
    typedConfirm("blog", {
      description: "Seed HANYA untuk koleksi kosong: setiap entri ditambahkan sebagai dokumen baru, jadi data yang sudah ada akan terduplikasi. Jika koleksi sudah berisi data, batalkan dan edit lewat formulir.",
      action: {
        label: 'Mulai',
        onClick: async () => {
          try {
            for (const b of staticBlogs) {
              await addDoc(collection(db, "blog"), {
                title: b.title,
                excerpt: b.excerpt,
                image: b.image,
                date: b.date,
                tags: b.tags,
                readTime: b.readTime,
                url: b.url,
                slug: b.slug,
                content: ["Artikel ini ditulis sebagai rangkuman praktik yang sering digunakan ketika membangun antarmuka modern. Fokus utamanya adalah membuat setiap interaksi terasa halus, responsif, dan selaras dengan identitas brand.", "Pendekatan yang digunakan menyeimbangkan antara sisi visual dan teknis. Setiap animasi, komponen, dan layout dipikirkan agar tidak mengorbankan performa, terutama di perangkat mobile dengan koneksi terbatas.", "Selain itu, struktur komponen dan penamaan juga dibuat rapi agar mudah dipelihara dan dikembangkan oleh tim di masa depan. Dengan demikian, artikel ini bukan hanya bicara tampilan, tetapi juga bagaimana menjaganya tetap scalable."]
              });
            }
            toast.success("Data berhasil di-seed!");
            fetchBlogs();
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
      accessor: (item) => (
        <img src={item.image} alt={item.title} className="w-16 h-12 object-cover rounded" />
      ),
    },
    { header: "Judul", accessor: "title" },
    { header: "Tanggal", accessor: "date" },
    { header: "Waktu Baca", accessor: "readTime" },
    {
      header: "Tags",
      accessor: (item) => (
        <div className="flex gap-1 flex-wrap">
          {item.tags?.map((t, i) => (
            <span key={i} className="bg-foreground/10 px-2 py-0.5 rounded text-xs">{t}</span>
          ))}
        </div>
      ),
    }
  ];

  return (
    <div className="p-4 sm:p-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-heading font-semibold">Manajemen Blog</h2>
          <p className="text-sm text-foreground/60">Kelola artikel blog Anda</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleSeed}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-foreground/5 text-foreground px-4 py-2 rounded-xl font-semibold hover:bg-foreground/10 transition-colors border border-foreground/10"
          >
            Seed Data
          </button>
          <div className="flex-1 sm:flex-none">
            <ElectricBorder color="#a855f7" speed={1} chaos={0.12} style={{ borderRadius: 12, display: "block" }}>
              <button
                onClick={() => handleOpenModal()}
                className="w-full flex items-center justify-center gap-2 bg-purple-500/80 text-white px-4 py-2 rounded-xl font-semibold hover:bg-purple-400 transition-colors"
              >
                <Plus className="w-4 h-4" /> Tambah Blog
              </button>
            </ElectricBorder>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8 opacity-50">Memuat data...</div>
      ) : (
        <AdminTable
          data={blogs}
          columns={columns}
          onEdit={handleOpenModal}
          onDelete={handleDelete}
        />
      )}

      <AdminModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingId ? "Edit Blog" : "Tambah Blog"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Penulis (Opsional, kosong = nama situs)</label>
            <input
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.author}
              onChange={(e) => setFormData({ ...formData, author: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Judul Artikel</label>
            <input
              required
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
          
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Slug (URL ramah SEO, huruf kecil & strip)</label>
            <input
              required
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Kutipan Pendek (Excerpt)</label>
            <textarea
              required
              rows={2}
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.excerpt}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Isi Konten (Gunakan enter ganda untuk paragraf baru)</label>
            <textarea
              required
              rows={5}
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            />
            <p className="text-[11px] leading-relaxed text-foreground/50">
              Penanda yang didukung (di awal baris): <code>## Judul</code>, <code>### Sub judul</code>, <code>&gt; kutipan</code>, <code>- daftar</code>, <code>1. daftar bernomor</code>, dan blok kode di antara dua baris <code>```</code>. Paragraf pertama tampil sebagai lead.
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">URL Gambar Utama</label>
            <input
              required
              type="url"
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground/70">Tanggal (Misal: Feb 2026)</label>
              <input
                required
                className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground/70">Waktu Baca (Misal: 5 min read)</label>
              <input
                required
                className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
                value={formData.readTime}
                onChange={(e) => setFormData({ ...formData, readTime: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground/70">Tags (pisahkan dengan koma)</label>
            <input
              required
              className="w-full bg-foreground/5 border border-foreground/10 p-2.5 rounded-lg text-sm"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="Contoh: React, Tailwind, UI/UX"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={handleCloseModal} className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-foreground/5">Batal</button>
            <ElectricBorder color="#a855f7" speed={1} chaos={0.12} style={{ borderRadius: 8, display: "inline-block" }}>
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-purple-500/80 text-white hover:bg-purple-400">Simpan</button>
            </ElectricBorder>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
