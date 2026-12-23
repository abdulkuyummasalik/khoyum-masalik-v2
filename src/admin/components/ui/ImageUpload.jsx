"use client";
import React, { useState, useRef } from 'react';
import { uploadImageToCloudinary } from "@/admin/lib/cloudinary";
import { UploadCloud, X, Loader2, Image as ImageIcon, FileText } from 'lucide-react';
import { toast } from 'sonner';

const ImageUpload = ({ value, onChange, moduleName }) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      toast.error('File harus berupa gambar atau PDF');
      return;
    }

    // Limit to 5MB (for example)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file maksimal adalah 5MB');
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading('Mengunggah gambar ke Cloudinary...');

    try {
      const url = await uploadImageToCloudinary(file, moduleName);
      onChange(url);
      toast.success('Gambar berhasil diunggah', { id: toastId });
    } catch (error) {
      toast.error(error.message, { id: toastId });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = () => {
    onChange('');
  };

  return (
    <div className="w-full">
      {value ? (
        <div className="relative rounded-xl overflow-hidden border border-foreground/10 bg-black/40 group max-h-48 flex justify-center items-center p-2">
          {value.toLowerCase().endsWith('.pdf') ? (
            <div className="flex flex-col items-center justify-center text-foreground/80 space-y-2 h-40">
              <FileText className="w-16 h-16 text-red-400" />
              <span className="text-sm font-medium">Dokumen PDF Terlampir</span>
              <a href={value} target="_blank" rel="noreferrer" className="text-xs text-sky-400 hover:underline">Lihat PDF</a>
            </div>
          ) : (
            <img src={value} alt="Preview" className="h-48 w-auto object-contain" />
          )}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button
              type="button"
              onClick={handleRemove}
              className="bg-red-500/90 text-white p-3 rounded-full hover:bg-red-600 transition-colors shadow-lg"
              title="Hapus Gambar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200
            ${isUploading ? 'border-sky-500/50 bg-sky-500/10' : 'border-foreground/20 hover:border-sky-500/50 hover:bg-foreground/5 bg-foreground/5'}`}
          onClick={() => !isUploading && fileInputRef.current?.click()}
        >
          {isUploading ? (
            <Loader2 className="w-10 h-10 text-sky-500 animate-spin mb-3" />
          ) : (
            <UploadCloud className="w-10 h-10 text-foreground/40 mb-3" />
          )}
          <span className="text-sm font-semibold text-foreground/80">
            {isUploading ? 'Mengunggah...' : 'Klik untuk memilih gambar'}
          </span>
          <span className="text-xs text-foreground/40 mt-2">Format didukung: PNG, JPG, WEBP, PDF (Maks 5MB)</span>
        </div>
      )}
      
      {/* Input opsional manual URL buat fallback jika malas nunggu / mau copy paste url dari web lain */}
      {!value && !isUploading && (
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <ImageIcon className="h-4 w-4 text-foreground/40" />
            </div>
            <input 
              type="text" 
              placeholder="Atau masukkan URL gambar/PDF langsung..." 
              value={value || ""}
              onChange={(e) => onChange(e.target.value)}
              className="w-full pl-10 pr-3 py-2 bg-foreground/5 border border-foreground/10 rounded-lg text-xs"
            />
          </div>
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/png, image/jpeg, image/webp, application/pdf"
        className="hidden"
      />
    </div>
  );
};

export default ImageUpload;
