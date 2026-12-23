"use client";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/**
 * next/image yang tidak menampilkan ikon rusak bila sumbernya gagal dimuat.
 * Untuk gambar `fill`, diganti latar bergaris halus (menjaga bentuk kartu); selain itu dihilangkan.
 */
export function SafeImage(props: ImageProps) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return props.fill ? (
      <span
        aria-hidden
        className="absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent_0_12px,rgb(255_255_255/0.045)_12px_24px)]"
      />
    ) : null;
  }
  return <Image {...props} onError={() => setFailed(true)} />;
}
