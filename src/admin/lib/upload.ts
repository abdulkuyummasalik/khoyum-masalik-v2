"use client";
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
export const MAX_IMAGE_MB = 5;

export const cloudinaryReady = () => !!(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME && process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET);

/** Pesan galat untuk file yang tidak boleh diunggah, atau null bila boleh. */
export function validateImageFile(file: { type: string; size: number }): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return "Format harus JPG, PNG, WebP, GIF, atau AVIF.";
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `Ukuran maksimal ${MAX_IMAGE_MB} MB.`;
  return null;
}

/** Unggah ke Cloudinary (unsigned preset). Melempar Error berpesan bahasa Indonesia. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  const bad = validateImageFile(file);
  if (bad) throw new Error(bad);
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  if (!cloud || !preset) throw new Error("Cloudinary belum diatur (NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME dan _UPLOAD_PRESET). Tempel URL gambar sebagai gantinya.");
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", preset);
  body.append("folder", `portfolio-khoyum-masalik/${folder}`);
  let res: Response;
  try {
    res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body });
  } catch {
    throw new Error("Tidak bisa menghubungi Cloudinary. Periksa koneksi internet.");
  }
  const json = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
  if (!res.ok || !json.secure_url) throw new Error(json.error?.message || "Gagal mengunggah gambar.");
  return json.secure_url;
}
