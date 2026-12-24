// Loader gambar kustom: Cloudinary (f_auto,q_auto,w_*), Unsplash (w, auto=format), lainnya apa adanya.
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  const q = quality ?? 75;
  if (src.includes("res.cloudinary.com") && src.includes("/image/upload/")) {
    return src.replace("/image/upload/", `/image/upload/f_auto,q_${q === 75 ? "auto" : q},w_${width},c_limit/`);
  }
  if (src.includes("images.unsplash.com")) {
    const u = new URL(src);
    u.searchParams.set("w", String(width));
    u.searchParams.set("auto", "format");
    u.searchParams.set("q", String(q));
    return u.toString();
  }
  // Berkas statis lokal: parameter lebar hanya agar next/image menganggap loader menghormati lebar (berkas sama, tanpa transformasi).
  if (src.startsWith("/")) return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
  return src;
}
