import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import ElectricBorder from "../../components/ElectricBorder";
import { toast } from "sonner";
import { Save, Plus, Trash2, Globe, Server, Zap, Layers, GitBranch, Code } from "lucide-react";
import { aboutData } from "../../datas/about";
import * as LucideIcons from "lucide-react";

import { typedConfirm } from "../../components/ui/TypeToConfirm";
export default function AboutAdmin() {
  const [techStack, setTechStack] = useState([]);
  const [stats, setStats] = useState([
    { n: 5, l: "Proyek Selesai", d: 2 },
    { n: 10, l: "Teknologi Dikuasai", d: 3 },
    { n: 3, l: "Tahun Pengalaman", d: 4 },
    { n: 10, l: "Sertifikat", d: 5 },
  ]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({
    title: "Perjalanan Saya",
    p1: "Saya adalah lulusan SMK Wikrama Bogor tahun 2026 dari jurusan Pengembangan Perangkat Lunak dan Gim (PPLG).",
    p2: "Saat ini saya aktif sebagai Freelance Web Developer dengan fokus membangun aplikasi web, sistem informasi, dan solusi digital. Saya berpengalaman membangun aplikasi end-to-end baik di sisi frontend maupun backend."
  });
  const [vision, setVision] = useState({
    title: "Visi & Misi",
    desc: "Menciptakan produk dan layanan digital yang fungsional, inovatif, dan mampu memberikan dampak positif yang nyata bagi penggunanya.",
    list: "Problem solving dalam pengembangan software, Membangun sistem yang scalable, Mengikuti perkembangan teknologi modern, Menjaga kualitas dan maintainability kode"
  });

  useEffect(() => {
    fetchAboutData();
  }, []);

  const fetchAboutData = async () => {
    try {
      const docRef = doc(db, "about", "data");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.techStack) setTechStack(data.techStack);
        if (data.stats) setStats(data.stats);
        if (data.profile) setProfile(data.profile);
        if (data.vision) {
          setVision({
            ...data.vision,
            list: Array.isArray(data.vision.list) ? data.vision.list.join(", ") : data.vision.list
          });
        }
      }
    } catch (error) {
      toast.error("Gagal mengambil data about: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      await setDoc(doc(db, "about", "data"), {
        techStack,
        stats,
        profile,
        vision: {
          ...vision,
          list: vision.list.split(",").map(i => i.trim()).filter(i => i)
        }
      });
      toast.success("Pengaturan About berhasil disimpan!");
    } catch (error) {
      toast.error("Terjadi kesalahan saat menyimpan: " + error.message);
    }
  };

  const handleSeed = () => {
    typedConfirm("about", {
      description: 'Ini akan menimpa data About dengan data default statis.',
      action: {
        label: 'Mulai Seed',
        onClick: async () => {
          try {
            const seedTechStack = aboutData.techStack;
            const seedStats = aboutData.stats;
            const seedProfile = aboutData.profile;
            const seedVision = aboutData.vision;
            
            await setDoc(doc(db, "about", "data"), {
              techStack: seedTechStack,
              stats: seedStats,
              profile: seedProfile,
              vision: seedVision
            });
            setTechStack(seedTechStack);
            setStats(seedStats);
            setProfile(seedProfile);
            setVision({
              ...seedVision,
              list: seedVision.list.join(", ")
            });
            toast.success("Data About berhasil di-seed!");
          } catch (error) {
            toast.error("Gagal seed: " + error.message);
          }
        }
      },
      cancel: { label: 'Batal' }
    });
  };

  const addTech = () => {
    setTechStack([...techStack, { iconName: "Code", label: "New Tech", color: "#ffffff" }]);
  };

  const removeTech = (idx) => {
    const newArr = [...techStack];
    newArr.splice(idx, 1);
    setTechStack(newArr);
  };

  const updateTech = (idx, field, value) => {
    const newArr = [...techStack];
    newArr[idx][field] = value;
    setTechStack(newArr);
  };

  const updateStat = (idx, field, value) => {
    const newArr = [...stats];
    newArr[idx][field] = field === 'n' ? Number(value) : value;
    setStats(newArr);
  };

  if (loading) return <div className="p-4 text-center">Memuat...</div>;

  return (
    <div className="p-4 sm:p-0 space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-heading font-semibold">Pengaturan About</h2>
          <p className="text-sm text-foreground/60">Kelola Tech Stack dan Statistik</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSeed}
            className="flex items-center justify-center gap-2 bg-foreground/5 text-foreground px-4 py-2 rounded-xl font-semibold hover:bg-foreground/10 transition-colors border border-foreground/10"
          >
            Seed Data
          </button>
          <ElectricBorder color="#10b981" speed={1} chaos={0.12} style={{ borderRadius: 12 }}>
            <button
              onClick={handleSave}
              className="flex items-center justify-center gap-2 bg-emerald-500/80 text-white px-6 py-2 rounded-xl font-semibold hover:bg-emerald-400 transition-colors"
            >
              <Save className="w-4 h-4" /> Simpan Perubahan
            </button>
          </ElectricBorder>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* PROFILE & VISION */}
        <div className="space-y-8">
          <div className="bg-foreground/[0.02] border border-foreground/10 p-6 rounded-2xl space-y-4">
            <h3 className="text-lg font-semibold mb-4">Pengantar (Perjalanan Saya)</h3>
            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Judul</label>
              <input type="text" value={profile.title} onChange={e => setProfile({...profile, title: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Paragraf 1</label>
              <textarea rows={3} value={profile.p1} onChange={e => setProfile({...profile, p1: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Paragraf 2</label>
              <textarea rows={3} value={profile.p2} onChange={e => setProfile({...profile, p2: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>
          </div>

          <div className="bg-foreground/[0.02] border border-foreground/10 p-6 rounded-2xl space-y-4">
            <h3 className="text-lg font-semibold mb-4">Visi & Misi</h3>
            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Judul</label>
              <input type="text" value={vision.title} onChange={e => setVision({...vision, title: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Deskripsi</label>
              <textarea rows={2} value={vision.desc} onChange={e => setVision({...vision, desc: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Daftar Misi (Pisahkan dengan koma)</label>
              <textarea rows={3} value={vision.list} onChange={e => setVision({...vision, list: e.target.value})} className="w-full bg-foreground/5 border border-foreground/10 rounded-lg p-2.5 text-sm" />
            </div>
          </div>
        </div>

        {/* STATISTIK & TECH STACK */}
        <div className="space-y-8">
          <div className="bg-foreground/[0.02] border border-foreground/10 p-6 rounded-2xl">
          <h3 className="text-lg font-semibold mb-4">Statistik (Angka)</h3>
          <div className="space-y-4">
            {stats.map((s, i) => (
              <div key={i} className="flex flex-wrap sm:flex-nowrap gap-3 items-center p-3 bg-foreground/5 rounded-xl">
                <div className="w-20">
                  <label className="text-xs text-foreground/50 mb-1 block">Angka</label>
                  <input
                    type="number"
                    value={s.n}
                    onChange={(e) => updateStat(i, 'n', e.target.value)}
                    className="w-full bg-background border border-foreground/10 rounded-lg p-2 text-sm"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-foreground/50 mb-1 block">Label</label>
                  <input
                    type="text"
                    value={s.l}
                    onChange={(e) => updateStat(i, 'l', e.target.value)}
                    className="w-full bg-background border border-foreground/10 rounded-lg p-2 text-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* TECH STACK */}
        <div className="bg-foreground/[0.02] border border-foreground/10 p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Tech Stack Utama</h3>
            <button
              onClick={addTech}
              className="flex items-center gap-1.5 text-xs bg-foreground/10 hover:bg-foreground/20 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah
            </button>
          </div>
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-foreground/20">
            {techStack.map((tech, i) => {
              const IconComp = LucideIcons[tech.iconName] || LucideIcons.HelpCircle;
              return (
                <div key={i} className="flex flex-wrap sm:flex-nowrap gap-3 items-center p-3 bg-foreground/5 border border-foreground/5 rounded-xl">
                  <div className="w-10 h-10 flex items-center justify-center bg-background rounded-lg border border-foreground/10 flex-shrink-0" style={{ color: tech.color }}>
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div className="w-32">
                    <label className="text-[10px] text-foreground/50 mb-1 block">Icon (Lucide)</label>
                    <input
                      type="text"
                      value={tech.iconName}
                      onChange={(e) => updateTech(i, 'iconName', e.target.value)}
                      className="w-full bg-background border border-foreground/10 rounded-lg p-2 text-sm"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] text-foreground/50 mb-1 block">Label</label>
                    <input
                      type="text"
                      value={tech.label}
                      onChange={(e) => updateTech(i, 'label', e.target.value)}
                      className="w-full bg-background border border-foreground/10 rounded-lg p-2 text-sm"
                    />
                  </div>
                  <div className="w-20">
                    <label className="text-[10px] text-foreground/50 mb-1 block">Color</label>
                    <input
                      type="color"
                      value={tech.color}
                      onChange={(e) => updateTech(i, 'color', e.target.value)}
                      className="w-full h-[38px] bg-background border border-foreground/10 rounded-lg p-1 cursor-pointer"
                    />
                  </div>
                  <button
                    onClick={() => removeTech(i)}
                    className="p-2 mt-4 sm:mt-0 text-red-400 hover:bg-red-400/10 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
