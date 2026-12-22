import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore/lite";
import { db } from "../../lib/firebase";
import ElectricBorder from "../../components/ElectricBorder";
import { toast } from "sonner";
import { Save, Plus, Trash2 } from "lucide-react";
import { NAV_ITEMS as staticNavItems } from "../../datas/nav";
import { FOOTER_TRAIL_IMAGES as staticFooterImages, footerNav as staticFooterNav, footerBio as staticFooterBio } from "../../datas/footer";
import { seoConfig as staticSeoConfig } from "../../datas/seo";

import { typedConfirm } from "../../lib/typedConfirm";
export default function SettingsAdmin() {
  const [activeTab, setActiveTab] = useState("nav");
  const [loading, setLoading] = useState(true);

  // Nav State
  const [navItems, setNavItems] = useState([]);

  // Footer State
  const [footerImages, setFooterImages] = useState([]);
  const [footerNav, setFooterNav] = useState([]);
  const [footerBio, setFooterBio] = useState("");

  const [seoSite, setSeoSite] = useState({});
  const [seoPages, setSeoPages] = useState({});
  const [seoSections, setSeoSections] = useState({});

  // Landing State
  const [landing, setLanding] = useState({
    hero: { name: "", title: "", handle: "", avatarUrl: "", email: "", marqueeText: "", headline: "", subtitle: "" },
    contact: { formspreeId: "", email: "" },
    cta: { whatsappUrl: "", emailUrl: "" },
    resume: { googleDriveId: "" }
  });

  // Visibility State
  const [visibility, setVisibility] = useState({
    hero: true, about: true, skills: true, services: true, projects: true,
    experience: true, certificates: true, gallery: true, resume: true,
    testimonials: true, blog: true, contact: true, cta: true,
    page_projects: true, page_gallery: true, page_blog: true
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const [navSnap, footerSnap, seoSnap, landingSnap, visibilitySnap] = await Promise.all([
        getDoc(doc(db, "settings", "nav")),
        getDoc(doc(db, "settings", "footer")),
        getDoc(doc(db, "settings", "seo")),
        getDoc(doc(db, "settings", "landing")),
        getDoc(doc(db, "settings", "visibility"))
      ]);

      if (navSnap.exists()) setNavItems(navSnap.data().items || []);
      if (footerSnap.exists()) {
        const d = footerSnap.data();
        setFooterImages(d.images || []);
        setFooterNav(d.nav || []);
        setFooterBio(d.bio || "");
      }
      if (seoSnap.exists()) {
        const d = seoSnap.data();
        setSeoSite(d.site || {});
        setSeoPages(d.pages || {});
        setSeoSections(d.sections || {});
      }
      if (landingSnap.exists()) {
        setLanding(landingSnap.data());
      }
      if (visibilitySnap.exists()) {
        setVisibility(visibilitySnap.data());
      }
    } catch (error) {
      toast.error("Gagal mengambil pengaturan: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNav = async () => {
    try {
      await setDoc(doc(db, "settings", "nav"), { items: navItems });
      toast.success("Navigasi berhasil disimpan!");
    } catch (e) { toast.error("Error: " + e.message); }
  };

  const handleSaveFooter = async () => {
    try {
      await setDoc(doc(db, "settings", "footer"), { images: footerImages, nav: footerNav, bio: footerBio });
      toast.success("Footer berhasil disimpan!");
    } catch (e) { toast.error("Error: " + e.message); }
  };

  const handleSaveSeo = async () => {
    try {
      await setDoc(doc(db, "settings", "seo"), { site: seoSite, pages: seoPages, sections: seoSections });
      toast.success("SEO berhasil disimpan!");
    } catch (e) { toast.error("Error: " + e.message); }
  };

  const handleSaveLanding = async () => {
    try {
      await setDoc(doc(db, "settings", "landing"), landing);
      toast.success("Landing & Kontak berhasil disimpan!");
    } catch (e) { toast.error("Error: " + e.message); }
  };

  const handleSaveVisibility = async () => {
    try {
      await setDoc(doc(db, "settings", "visibility"), visibility);
      toast.success("Pengaturan Tampilan berhasil disimpan!");
    } catch (e) { toast.error("Error: " + e.message); }
  };

  const handleSeed = () => {
    typedConfirm(`settings-${activeTab}`, {
      description: 'Ini akan menimpa tab yang aktif dengan data default statis.',
      action: {
        label: 'Mulai',
        onClick: async () => {
          try {
            if (activeTab === "nav") {
              await setDoc(doc(db, "settings", "nav"), { items: staticNavItems });
              setNavItems(staticNavItems);
            } else if (activeTab === "footer") {
              await setDoc(doc(db, "settings", "footer"), { images: staticFooterImages, nav: staticFooterNav, bio: staticFooterBio });
              setFooterImages(staticFooterImages);
              setFooterNav(staticFooterNav);
              setFooterBio(staticFooterBio);
            } else if (activeTab === "seo") {
              await setDoc(doc(db, "settings", "seo"), staticSeoConfig);
              setSeoSite(staticSeoConfig.site);
              setSeoPages(staticSeoConfig.pages);
              setSeoSections(staticSeoConfig.sections);
            } else if (activeTab === "landing") {
              const seedLanding = {
                hero: { name: "Khoyum Masalik", title: "Software Engineer", handle: "khoyum_28", avatarUrl: "/km.png", email: "abdulkuyummasalik@gmail.com", marqueeText: "Khoyum ✦ Masalik ✦ Software ✦ Engineer ✦", headline: "Saya seorang Software Engineer yang berfokus membangun aplikasi web modern, scalable, dan berkualitas tinggi.", subtitle: "Selamat datang di portofolio saya ✦\nGulir ke bawah untuk melihat proyek saya." },
                contact: { formspreeId: "mvgrkprr", email: "abdulkuyummasalik@gmail.com" },
                cta: { whatsappUrl: "https://wa.me/6282246108750?text=Halo%20Khoyum%2C%20saya%20tertarik%20kolaborasi", emailUrl: "mailto:abdulkuyummasalik@gmail.com?subject=Kolaborasi%20Proyek&body=Hai%20Khoyum%2C" },
                resume: { googleDriveId: "1CGPTaiaD5y3ZHa7e4zaVy7-3jkgxHIXp" }
              };
              await setDoc(doc(db, "settings", "landing"), seedLanding);
              setLanding(seedLanding);
            } else if (activeTab === "visibility") {
              const seedVisibility = {
                hero: true, about: true, skills: true, services: true, projects: true,
                experience: true, certificates: true, gallery: true, resume: true,
                testimonials: true, blog: true, contact: true, cta: true,
                page_projects: true, page_gallery: true, page_blog: true
              };
              await setDoc(doc(db, "settings", "visibility"), seedVisibility);
              setVisibility(seedVisibility);
            }
            toast.success(`Data ${activeTab.toUpperCase()} berhasil di-seed!`);
          } catch (error) {
            toast.error("Gagal seed: " + error.message);
          }
        }
      },
      cancel: { label: 'Batal' }
    });
  };

  // Nav Handlers
  const addNavItem = () => setNavItems([...navItems, { label: "Baru", type: "section", target: "" }]);
  const updateNavItem = (i, f, v) => {
    const a = [...navItems];
    a[i][f] = v;
    if (f === 'type') {
      if (v === 'section') { delete a[i].path; a[i].target = ""; }
      else { delete a[i].target; a[i].path = ""; }
    }
    setNavItems(a);
  };
  const removeNavItem = (i) => setNavItems(navItems.filter((_, idx) => idx !== i));

  // Footer Handlers
  const addFooterNav = () => setFooterNav([...footerNav, { label: "Baru", href: "#" }]);
  const updateFooterNav = (i, f, v) => { const a = [...footerNav]; a[i][f] = v; setFooterNav(a); };
  const removeFooterNav = (i) => setFooterNav(footerNav.filter((_, idx) => idx !== i));

  if (loading) return <div className="p-4 text-center">Memuat...</div>;

  return (
    <div className="p-4 sm:p-0 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-heading font-semibold">Pengaturan Global</h2>
          <p className="text-sm text-foreground/60">Kelola Navigasi, Footer, dan SEO</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button onClick={handleSeed} className="flex items-center justify-center gap-2 bg-foreground/5 text-foreground px-4 py-2 rounded-xl font-semibold hover:bg-foreground/10 transition-colors border border-foreground/10">
            Seed Data {activeTab.toUpperCase()}
          </button>
          <ElectricBorder color="#a855f7" speed={1} chaos={0.12} style={{ borderRadius: 12 }}>
            <button
              onClick={() => {
                if (activeTab === "nav") handleSaveNav();
                if (activeTab === "footer") handleSaveFooter();
                if (activeTab === "seo") handleSaveSeo();
                if (activeTab === "landing") handleSaveLanding();
                if (activeTab === "visibility") handleSaveVisibility();
              }}
              className="flex items-center justify-center gap-2 bg-purple-500/80 text-white px-6 py-2 rounded-xl font-semibold hover:bg-purple-400 transition-colors"
            >
              <Save className="w-4 h-4" /> Simpan {activeTab.toUpperCase()}
            </button>
          </ElectricBorder>
        </div>
      </div>

      <div className="flex gap-2 border-b border-foreground/10 pb-2 overflow-x-auto">
        <button onClick={() => setActiveTab("nav")} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${activeTab === 'nav' ? 'bg-purple-500/20 text-purple-400' : 'text-foreground/60 hover:bg-foreground/5'}`}>Navigasi</button>
        <button onClick={() => setActiveTab("footer")} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${activeTab === 'footer' ? 'bg-purple-500/20 text-purple-400' : 'text-foreground/60 hover:bg-foreground/5'}`}>Footer</button>
        <button onClick={() => setActiveTab("seo")} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${activeTab === 'seo' ? 'bg-purple-500/20 text-purple-400' : 'text-foreground/60 hover:bg-foreground/5'}`}>SEO & Meta</button>
        <button onClick={() => setActiveTab("landing")} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${activeTab === 'landing' ? 'bg-purple-500/20 text-purple-400' : 'text-foreground/60 hover:bg-foreground/5'}`}>Landing & Kontak</button>
        <button onClick={() => setActiveTab("visibility")} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${activeTab === 'visibility' ? 'bg-purple-500/20 text-purple-400' : 'text-foreground/60 hover:bg-foreground/5'}`}>Tampilan</button>
      </div>

      <div className="bg-foreground/[0.02] border border-foreground/10 p-4 sm:p-6 rounded-2xl">
        {activeTab === "nav" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium text-lg">Menu Navigasi Utama</h3>
              <button onClick={addNavItem} className="flex items-center gap-1 bg-foreground/10 px-3 py-1.5 rounded-lg text-xs hover:bg-foreground/20"><Plus className="w-3.5 h-3.5" /> Tambah Menu</button>
            </div>
            {navItems.map((item, i) => (
              <div key={i} className="flex flex-wrap sm:flex-nowrap gap-3 items-center p-3 bg-foreground/5 rounded-xl border border-foreground/5">
                <div className="flex-1">
                  <label className="text-[10px] text-foreground/50 block mb-1">Label</label>
                  <input value={item.label} onChange={e => updateNavItem(i, 'label', e.target.value)} className="w-full bg-background border border-foreground/10 p-2 rounded-lg text-sm" />
                </div>
                <div className="w-32">
                  <label className="text-[10px] text-foreground/50 block mb-1">Tipe</label>
                  <select value={item.type} onChange={e => updateNavItem(i, 'type', e.target.value)} className="w-full bg-background border border-foreground/10 p-2 rounded-lg text-sm">
                    <option value="section">Section (#)</option>
                    <option value="page">Page (/)</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="text-[10px] text-foreground/50 block mb-1">Target / Path</label>
                  <input value={item.target || item.path || ""} onChange={e => updateNavItem(i, item.type === 'section' ? 'target' : 'path', e.target.value)} placeholder={item.type === 'section' ? 'about' : '/about'} className="w-full bg-background border border-foreground/10 p-2 rounded-lg text-sm" />
                </div>
                <button onClick={() => removeNavItem(i)} className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg mt-4 sm:mt-0"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        )}

        {activeTab === "footer" && (
          <div className="space-y-8">
            <div className="space-y-2">
              <label className="font-medium text-sm block">Footer Bio</label>
              <textarea rows="2" value={footerBio} onChange={e => setFooterBio(e.target.value)} className="w-full bg-background border border-foreground/10 p-3 rounded-xl text-sm" />
            </div>

            <div className="space-y-2">
              <label className="font-medium text-sm block">URL Gambar Trail (Koma dipisahkan)</label>
              <textarea rows="3" value={footerImages.join(',\n')} onChange={e => setFooterImages(e.target.value.split(',').map(s => s.trim()).filter(s => s))} className="w-full bg-background border border-foreground/10 p-3 rounded-xl text-xs font-mono" />
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-medium text-sm">Menu Navigasi Footer</h3>
                <button onClick={addFooterNav} className="flex items-center gap-1 bg-foreground/10 px-3 py-1.5 rounded-lg text-xs hover:bg-foreground/20"><Plus className="w-3.5 h-3.5" /> Tambah</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {footerNav.map((item, i) => (
                  <div key={i} className="p-3 bg-foreground/5 border border-foreground/5 rounded-xl flex items-end gap-2">
                    <div className="flex-1 space-y-2">
                      <input value={item.label} onChange={e => updateFooterNav(i, 'label', e.target.value)} placeholder="Label" className="w-full bg-background border border-foreground/10 p-1.5 rounded text-xs" />
                      <input value={item.href} onChange={e => updateFooterNav(i, 'href', e.target.value)} placeholder="Href" className="w-full bg-background border border-foreground/10 p-1.5 rounded text-xs" />
                    </div>
                    <button onClick={() => removeFooterNav(i)} className="p-1.5 text-red-400 hover:bg-red-400/10 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "seo" && (
          <div className="space-y-8">
            <p className="text-xs text-yellow-500 bg-yellow-500/10 p-3 rounded-xl border border-yellow-500/20">Konfigurasi SEO (JSON bentuk struktur nested). Gunakan Seed Data jika pertama kali pengaturan untuk mendapatkan struktur dasar. Data ini langsung merepresentasikan objek <b>seoConfig</b>.</p>
            <div className="space-y-2">
              <label className="font-medium text-sm block">Site Global Config</label>
              <textarea rows="4" value={JSON.stringify(seoSite, null, 2)} onChange={e => { try { setSeoSite(JSON.parse(e.target.value)) } catch { /* JSON belum valid: abaikan */ } }} className="w-full bg-background border border-foreground/10 p-3 rounded-xl text-xs font-mono" />
            </div>
            <div className="space-y-2">
              <label className="font-medium text-sm block">Pages Config</label>
              <textarea rows="8" value={JSON.stringify(seoPages, null, 2)} onChange={e => { try { setSeoPages(JSON.parse(e.target.value)) } catch { /* JSON belum valid: abaikan */ } }} className="w-full bg-background border border-foreground/10 p-3 rounded-xl text-xs font-mono" />
            </div>
            <div className="space-y-2">
              <label className="font-medium text-sm block">Sections Config</label>
              <textarea rows="8" value={JSON.stringify(seoSections, null, 2)} onChange={e => { try { setSeoSections(JSON.parse(e.target.value)) } catch { /* JSON belum valid: abaikan */ } }} className="w-full bg-background border border-foreground/10 p-3 rounded-xl text-xs font-mono" />
            </div>
          </div>
        )}

        {activeTab === "landing" && (
          <div className="space-y-8">
            <p className="text-xs text-yellow-500 bg-yellow-500/10 p-3 rounded-xl border border-yellow-500/20">Konfigurasi Landing & Kontak (JSON bentuk struktur nested). Gunakan Seed Data jika pertama kali pengaturan.</p>
            <div className="space-y-2">
              <label className="font-medium text-sm block">Data Landing & Kontak</label>
              <textarea
                rows="15"
                value={JSON.stringify(landing, null, 2)}
                onChange={e => {
                  try {
                    setLanding(JSON.parse(e.target.value));
                  } catch { /* JSON belum valid: abaikan */ }
                }}
                className="w-full bg-background border border-foreground/10 p-3 rounded-xl text-xs font-mono"
              />
            </div>
          </div>
        )}

        {activeTab === "visibility" && (
          <div className="space-y-6">
            <div className="bg-sky-500/10 border border-sky-500/20 p-4 rounded-xl mb-4">
              <h3 className="font-semibold text-sky-400 mb-1">Pengaturan Tampilan (Visibilitas)</h3>
              <p className="text-xs text-foreground/70">Nyalakan atau matikan bagian yang ingin ditampilkan ke publik. Halaman spesifik dan Section Beranda diatur secara terpisah.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h4 className="font-medium text-sm border-b border-foreground/10 pb-2">Bagian Beranda (Home Sections)</h4>
                {["about", "skills", "services", "projects", "experience", "certificates", "gallery", "resume", "testimonials", "blog", "contact", "cta"].map((key) => (
                  <div key={key} className="flex items-center justify-between p-3 bg-foreground/5 rounded-xl border border-foreground/5">
                    <span className="text-sm font-medium capitalize">{key === 'cta' ? 'Call to Action' : key === 'experience' ? 'Pengalaman' : key === 'skills' ? 'Keahlian' : key === 'services' ? 'Layanan' : key === 'projects' ? 'Proyek' : key === 'certificates' ? 'Sertifikat' : key === 'gallery' ? 'Galeri' : key === 'testimonials' ? 'Testimoni' : key === 'about' ? 'Tentang' : key === 'contact' ? 'Kontak' : key}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={visibility[key] ?? true}
                        onChange={(e) => setVisibility({...visibility, [key]: e.target.checked})}
                      />
                      <div className="w-9 h-5 bg-foreground/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-500"></div>
                    </label>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-sm border-b border-foreground/10 pb-2">Halaman Khusus (Dedicated Pages)</h4>
                {["page_projects", "page_gallery", "page_blog"].map((key) => (
                  <div key={key} className="flex items-center justify-between p-3 bg-foreground/5 rounded-xl border border-foreground/5">
                    <span className="text-sm font-medium capitalize">Halaman {key.replace('page_', '')}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={visibility[key] ?? true}
                        onChange={(e) => setVisibility({...visibility, [key]: e.target.checked})}
                      />
                      <div className="w-9 h-5 bg-foreground/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-500"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
