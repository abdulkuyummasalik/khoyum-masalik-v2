import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import ElectricBorder from "../../components/ElectricBorder";
import { toast } from "sonner";
import { Save, Plus, Trash2, X } from "lucide-react";
import { skillsData } from "../../datas/skills";
import * as SiIcons from 'react-icons/si';

import { typedConfirm } from "../../components/ui/TypeToConfirm";
export default function SkillsAdmin() {
  const [skills, setSkills] = useState([]);
  const [skillGroups, setSkillGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSkillsData();
  }, []);

  const fetchSkillsData = async () => {
    try {
      const docRef = doc(db, "skills", "data");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.skills) setSkills(data.skills);
        if (data.skillGroups) setSkillGroups(data.skillGroups);
      }
    } catch (error) {
      toast.error("Gagal mengambil data skills: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      await setDoc(doc(db, "skills", "data"), {
        skills,
        skillGroups
      });
      toast.success("Pengaturan Skills berhasil disimpan!");
    } catch (error) {
      toast.error("Terjadi kesalahan saat menyimpan: " + error.message);
    }
  };

  const handleSeed = () => {
    typedConfirm("skills", {
      description: 'Ini akan menimpa data Skills dengan data default statis.',
      action: {
        label: 'Mulai Seed',
        onClick: async () => {
          try {
            await setDoc(doc(db, "skills", "data"), skillsData);
            setSkills(skillsData.skills);
            setSkillGroups(skillsData.skillGroups);
            toast.success("Data Skills berhasil di-seed!");
          } catch (error) {
            toast.error("Gagal seed: " + error.message);
          }
        }
      },
      cancel: { label: 'Batal' }
    });
  };

  // --- Skills Loop Functions ---
  const addSkill = () => setSkills([...skills, { iconName: "SiReact", color: "#ffffff", title: "New Skill", href: "#" }]);
  const removeSkill = (idx) => setSkills(skills.filter((_, i) => i !== idx));
  const updateSkill = (idx, field, value) => {
    const newArr = [...skills];
    newArr[idx][field] = value;
    setSkills(newArr);
  };

  // --- Skill Groups Functions ---
  const addGroup = () => setSkillGroups([...skillGroups, { title: "New Group", caption: "", items: [], icons: [] }]);
  const removeGroup = (idx) => setSkillGroups(skillGroups.filter((_, i) => i !== idx));
  const updateGroup = (idx, field, value) => {
    const newArr = [...skillGroups];
    newArr[idx][field] = value;
    setSkillGroups(newArr);
  };
  const updateGroupItems = (idx, valueStr) => {
    const newArr = [...skillGroups];
    newArr[idx].items = valueStr.split(',').map(s => s.trim()).filter(s => s);
    setSkillGroups(newArr);
  };
  const addGroupIcon = (idx) => {
    const newArr = [...skillGroups];
    newArr[idx].icons.push({ iconName: "SiReact", color: "#ffffff" });
    setSkillGroups(newArr);
  };
  const updateGroupIcon = (gIdx, iconIdx, field, value) => {
    const newArr = [...skillGroups];
    newArr[gIdx].icons[iconIdx][field] = value;
    setSkillGroups(newArr);
  };
  const removeGroupIcon = (gIdx, iconIdx) => {
    const newArr = [...skillGroups];
    newArr[gIdx].icons = newArr[gIdx].icons.filter((_, i) => i !== iconIdx);
    setSkillGroups(newArr);
  };

  if (loading) return <div className="p-4 text-center">Memuat...</div>;

  return (
    <div className="p-4 sm:p-0 space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-heading font-semibold">Pengaturan Keahlian (Skills)</h2>
          <p className="text-sm text-foreground/60">Kelola logo running text dan grup keahlian</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleSeed} className="flex items-center justify-center gap-2 bg-foreground/5 text-foreground px-4 py-2 rounded-xl font-semibold hover:bg-foreground/10 transition-colors border border-foreground/10">
            Seed Data
          </button>
          <ElectricBorder color="#10b981" speed={1} chaos={0.12} style={{ borderRadius: 12 }}>
            <button onClick={handleSave} className="flex items-center justify-center gap-2 bg-emerald-500/80 text-white px-6 py-2 rounded-xl font-semibold hover:bg-emerald-400 transition-colors">
              <Save className="w-4 h-4" /> Simpan Perubahan
            </button>
          </ElectricBorder>
        </div>
      </div>

      <div className="space-y-8">
        {/* SKILLS LOOP */}
        <div className="bg-foreground/[0.02] border border-foreground/10 p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Running Logos</h3>
            <button onClick={addSkill} className="flex items-center gap-1.5 text-xs bg-foreground/10 hover:bg-foreground/20 px-3 py-1.5 rounded-lg transition-colors">
              <Plus className="w-3.5 h-3.5" /> Tambah
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-foreground/20">
            {skills.map((skill, i) => {
              const IconComp = SiIcons[skill.iconName] || SiIcons.SiActigraph;
              return (
                <div key={i} className="p-3 bg-foreground/5 border border-foreground/5 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 flex items-center justify-center bg-background rounded-lg border border-foreground/10" style={{ color: skill.color }}>
                        <IconComp className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-semibold">{skill.title}</span>
                    </div>
                    <button onClick={() => removeSkill(i)} className="text-red-400 p-1 hover:bg-red-400/10 rounded">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-foreground/50 block mb-1">Nama Icon (React-Icons/Si)</label>
                      <input type="text" value={skill.iconName} onChange={(e) => updateSkill(i, 'iconName', e.target.value)} className="w-full bg-background border border-foreground/10 rounded p-1.5 text-xs" />
                    </div>
                    <div>
                      <label className="text-[10px] text-foreground/50 block mb-1">Warna Icon</label>
                      <input type="color" value={skill.color} onChange={(e) => updateSkill(i, 'color', e.target.value)} className="w-full h-[26px] bg-background border border-foreground/10 rounded cursor-pointer" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-foreground/50 block mb-1">Judul Tooltip</label>
                    <input type="text" value={skill.title} onChange={(e) => updateSkill(i, 'title', e.target.value)} className="w-full bg-background border border-foreground/10 rounded p-1.5 text-xs" />
                  </div>
                  <div>
                    <label className="text-[10px] text-foreground/50 block mb-1">URL Referensi</label>
                    <input type="text" value={skill.href} onChange={(e) => updateSkill(i, 'href', e.target.value)} className="w-full bg-background border border-foreground/10 rounded p-1.5 text-xs" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SKILL GROUPS */}
        <div className="bg-foreground/[0.02] border border-foreground/10 p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Grup Keahlian (Bento Box)</h3>
            <button onClick={addGroup} className="flex items-center gap-1.5 text-xs bg-foreground/10 hover:bg-foreground/20 px-3 py-1.5 rounded-lg transition-colors">
              <Plus className="w-3.5 h-3.5" /> Tambah Grup
            </button>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {skillGroups.map((group, i) => (
              <div key={i} className="p-4 bg-foreground/5 border border-foreground/5 rounded-xl space-y-4 relative">
                <button onClick={() => removeGroup(i)} className="absolute top-4 right-4 text-red-400 p-1.5 hover:bg-red-400/10 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
                
                <div className="pr-10 grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-foreground/50 block mb-1">Judul Grup</label>
                    <input type="text" value={group.title} onChange={(e) => updateGroup(i, 'title', e.target.value)} className="w-full bg-background border border-foreground/10 rounded-lg p-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-foreground/50 block mb-1">Keterangan Singkat</label>
                    <input type="text" value={group.caption} onChange={(e) => updateGroup(i, 'caption', e.target.value)} className="w-full bg-background border border-foreground/10 rounded-lg p-2 text-sm" />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-foreground/50 block mb-1">Daftar Label (pisahkan dengan koma)</label>
                  <textarea rows="2" value={group.items.join(', ')} onChange={(e) => updateGroupItems(i, e.target.value)} className="w-full bg-background border border-foreground/10 rounded-lg p-2 text-sm" />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs text-foreground/50">Icon Grup (kiri atas)</label>
                    <button onClick={() => addGroupIcon(i)} className="text-[10px] bg-foreground/10 px-2 py-1 rounded">Tambah Icon</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.icons.map((icon, icIdx) => {
                      const IconComp = SiIcons[icon.iconName] || SiIcons.SiActigraph;
                      return (
                        <div key={icIdx} className="flex items-center gap-1 bg-background border border-foreground/10 p-1 rounded-lg">
                          <IconComp className="w-4 h-4 mx-1" style={{ color: icon.color }} />
                          <input type="text" value={icon.iconName} onChange={(e) => updateGroupIcon(i, icIdx, 'iconName', e.target.value)} className="w-20 bg-transparent text-[10px] outline-none border-b border-foreground/20" placeholder="Icon Name" />
                          <input type="color" value={icon.color} onChange={(e) => updateGroupIcon(i, icIdx, 'color', e.target.value)} className="w-4 h-4 p-0 border-none bg-transparent cursor-pointer" />
                          <button onClick={() => removeGroupIcon(i, icIdx)} className="text-red-400 hover:text-red-300 ml-1"><X className="w-3 h-3" /></button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
