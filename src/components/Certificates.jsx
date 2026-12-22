import { useEffect, useState } from "react";
import { getCollection } from "../lib/data";
import SectionHeader from "./SectionHeader";
import CardGlare from "./CardGlare";
import { Award, Calendar, X, FileText } from "lucide-react";

export default function Certificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCert, setSelectedCert] = useState(null);

  // Prevent scroll when modal is open
  useEffect(() => {
    if (selectedCert) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [selectedCert]);

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const data = await getCollection("certificates");
        data.sort((a, b) => new Date(b.tanggal_didapatkan || 0) - new Date(a.tanggal_didapatkan || 0));
        setCertificates(data);
      } catch (error) {
        console.error("Error fetching certificates", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCertificates();
  }, []);

  if (loading) {
    return (
      <section id="certificates" className="py-24 text-foreground relative scroll-mt-20">
        <div className="km-container">
          <SectionHeader
            titlePrefix="Sertifikasi & "
            titleHighlight="Penghargaan"
            description="Validasi keahlian teknis melalui pengakuan profesional dari platform industri terkemuka."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse mt-12">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-[320px] bg-foreground/5 rounded-[24px]" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (certificates.length === 0) return null;

  const getThumbnailUrl = (url) => {
    if (!url) return '';
    if (url.toLowerCase().endsWith('.pdf')) {
      return url.replace(/\.pdf$/i, '.jpg');
    }
    return url;
  };


  return (
    <section id="certificates" className="py-24 text-foreground relative scroll-mt-20">
      <div className="km-container relative z-10">
        <SectionHeader
          titlePrefix="Sertifikasi & "
          titleHighlight="Penghargaan"
          description="Validasi keahlian teknis melalui pengakuan profesional dari platform industri terkemuka."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
          {certificates.map((cert) => (
            <CardGlare
              key={cert.id}
              className="relative rounded-[24px] overflow-hidden border border-foreground/10 group flex flex-col h-full cursor-pointer"
              roundedClass="rounded-[24px]"
              style={{
                background: "linear-gradient(145deg, rgba(30,30,40,0.6) 0%, rgba(20,20,30,0.8) 100%)",
                backdropFilter: "blur(20px)"
              }}
              onClick={() => setSelectedCert(cert)}
            >
              <div className="relative w-full h-48 overflow-hidden bg-black/40">
                <img
                  src={getThumbnailUrl(cert.gambar)}
                  alt={`Sertifikat ${cert.nama}`}
                  width={640}
                  height={384}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
                <div className="absolute top-4 left-4 bg-(--km-accent)/20 text-(--km-accent) border border-(--km-accent)/30 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md flex items-center gap-1.5">
                  <Award className="w-3 h-3" /> {cert.kategori}
                </div>
              </div>
              
              <div className="p-6 flex flex-col flex-grow relative">
                <h3 className="text-xl font-heading font-bold mb-2 group-hover:text-(--km-accent) transition-colors duration-300">
                  {cert.nama}
                </h3>
                
                <p className="text-sm text-foreground/70 mb-6 flex-grow leading-relaxed">
                  {cert.deskripsi}
                </p>
                
                <div className="flex items-center text-xs text-foreground/50 font-medium pt-4 border-t border-foreground/10 mt-auto">
                  <Calendar className="w-4 h-4 mr-2 text-foreground/40" />
                  {cert.tanggal_didapatkan ? new Date(cert.tanggal_didapatkan).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : ""} 
                  {cert.tanggal_berakhir && (
                    <span className="ml-1 opacity-75">
                      &rarr; {new Date(cert.tanggal_berakhir).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
                    </span>
                  )}
                </div>
              </div>
            </CardGlare>
          ))}
        </div>
      </div>

      {/* Certificate Detail Modal */}
      {selectedCert && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
          onClick={() => setSelectedCert(null)}
          style={{ animation: 'fadeIn 0.2s ease-out' }}
        >
          <div 
            className="bg-background/95 border border-foreground/10 rounded-[24px] shadow-2xl max-w-4xl w-full max-h-[95vh] overflow-y-auto flex flex-col relative transform transition-transform"
            onClick={e => e.stopPropagation()}
          >
            <div className="relative w-full bg-neutral-900/50 p-4 sm:p-8 flex items-center justify-center">
              <button 
                className="absolute top-4 right-4 z-10 bg-black/50 text-white p-2 rounded-full hover:bg-black/80 hover:scale-110 transition-all backdrop-blur-md"
                onClick={() => setSelectedCert(null)}
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
              <img 
                src={getThumbnailUrl(selectedCert.gambar)} 
                alt={`Sertifikat ${selectedCert.nama}`} 
                className="max-w-full h-auto max-h-[60vh] object-contain rounded-xl shadow-lg border border-white/5 bg-black/20"
                loading="lazy"
                decoding="async"
              />
              
              {selectedCert.gambar && selectedCert.gambar.toLowerCase().endsWith('.pdf') && (
                <a 
                  href={getThumbnailUrl(selectedCert.gambar)} 
                  target="_blank" 
                  rel="noreferrer"
                  className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-(--km-accent)/90 hover:bg-(--km-accent) text-(--km-accent-fg) px-6 py-2.5 rounded-full font-semibold shadow-xl backdrop-blur-md transition-all flex items-center gap-2 hover:scale-105 border border-(--km-accent)/50"
                  title="Membuka versi gambar (resolusi tinggi) untuk menghindari pemblokiran PDF oleh Cloudinary"
                >
                  <FileText className="w-4 h-4" /> Buka Resolusi Penuh
                </a>
              )}
            </div>
            <div className="p-6 sm:p-8 flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="bg-(--km-accent)/20 text-(--km-accent) border border-(--km-accent)/30 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                  <Award className="w-4 h-4" /> {selectedCert.kategori}
                </div>
                <div className="flex items-center text-xs text-foreground/60 font-medium px-3 py-1.5 rounded-full border border-foreground/10 bg-foreground/5">
                  <Calendar className="w-4 h-4 mr-2" />
                  {selectedCert.tanggal_didapatkan ? new Date(selectedCert.tanggal_didapatkan).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : "Tidak ada tanggal"} 
                  {selectedCert.tanggal_berakhir && (
                    <span className="ml-1 opacity-75">
                      &rarr; {new Date(selectedCert.tanggal_berakhir).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
                    </span>
                  )}
                </div>
              </div>
              <h2 className="text-2xl sm:text-3xl font-heading font-bold text-foreground mt-2">{selectedCert.nama}</h2>
              <div className="w-12 h-1 bg-(--km-accent) rounded-full my-2"></div>
              <p className="text-foreground/80 leading-relaxed text-sm sm:text-base whitespace-pre-wrap">
                {selectedCert.deskripsi}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
