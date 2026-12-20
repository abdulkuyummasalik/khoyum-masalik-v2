// Helper gambar: URL ukuran/format teroptimasi + srcset responsif.
// - Cloudinary : sisipkan transformasi f_auto,q_auto,w_<lebar>
// - Unsplash   : parameter w, q, fm=webp (imgix)
// - picsum     : ekstensi .webp
// - lainnya    : dikembalikan apa adanya

const CLOUDINARY_RE = /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;

// Avatar lokal: gunakan versi WebP yang jauh lebih kecil
export function optimizedAvatar(url) {
  return url === "/km.png" ? "/km.webp" : url;
}

export function imageUrl(url, width) {
  if (!url || typeof url !== "string") return url;

  const cld = url.match(CLOUDINARY_RE);
  if (cld) {
    const [, base, rest] = cld;
    // lewati jika sudah ada transformasi f_auto
    if (/^[^/]*f_auto/.test(rest)) return url;
    const t = ["f_auto", "q_auto", width ? `w_${width}` : null, width ? "c_limit" : null]
      .filter(Boolean)
      .join(",");
    return `${base}${t}/${rest}`;
  }

  if (/^https?:\/\/images\.unsplash\.com\//.test(url)) {
    try {
      const u = new URL(url);
      if (width) u.searchParams.set("w", String(width));
      u.searchParams.set("q", "75");
      u.searchParams.set("fm", "webp");
      u.searchParams.delete("auto");
      u.searchParams.set("auto", "format");
      return u.toString();
    } catch {
      return url;
    }
  }

  const picsum = url.match(/^(https?:\/\/picsum\.photos\/id\/\d+\/\d+\/\d+)(\.\w+)?(\?.*)?$/);
  if (picsum) return `${picsum[1]}.webp${picsum[3] || ""}`;

  return url;
}

// {src, srcSet} untuk <img>. widths: daftar lebar (px) kandidat.
export function responsive(url, widths = [480, 800, 1200]) {
  if (!url || typeof url !== "string") return { src: url };
  const mid = widths[Math.floor((widths.length - 1) / 2)];
  const optimizable = CLOUDINARY_RE.test(url) || /images\.unsplash\.com/.test(url);
  if (!optimizable) return { src: imageUrl(url, mid) };
  return {
    src: imageUrl(url, mid),
    srcSet: widths.map((w) => `${imageUrl(url, w)} ${w}w`).join(", "),
  };
}
