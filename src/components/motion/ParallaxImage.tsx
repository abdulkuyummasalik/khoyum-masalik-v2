import type { ReactNode } from "react";

/**
 * Bingkai gambar berparalaks (server component; efeknya diikat MotionRoot lewat data-m="pimg").
 * - Bingkai berrasio tetap (`className` memuat aspect-*) → tanpa layout shift.
 * - Isi (`children`, biasanya <SafeImage fill />) ada di lapisan .m-pimg-inner yang 14% lebih tinggi dari bingkai,
 *   lalu bergeser berlawanan arah saat bingkai melewati viewport (desktop saja). Tanpa JS: gambar tetap terpotong rapi.
 * - Reveal masuk (clip-path dari bawah) sekali jalan untuk bingkai di bawah lipatan; matikan dengan reveal={false}.
 * - `overlay`: elemen di atas gambar (label, kursor) yang tidak ikut bergeser.
 */
export function ParallaxImage({
  className = "",
  children,
  overlay,
  parallax = true,
  reveal = true,
  vt,
}: {
  className?: string;
  children: ReactNode;
  overlay?: ReactNode;
  parallax?: boolean;
  reveal?: boolean;
  /** Transisi bersama ke halaman detail: "card" = bingkai kartu (diberi nama saat diklik), "cover" = sampul halaman detail. */
  vt?: "card" | "cover";
}) {
  return (
    <div
      data-m="pimg"
      data-m-parallax={parallax ? undefined : "off"}
      data-m-reveal={reveal ? undefined : "off"}
      data-vt={vt === "card" ? "" : undefined}
      className={`relative overflow-hidden ${vt === "cover" ? "vt-cover " : ""}${className}`}
    >
      <div className="m-pimg-inner">{children}</div>
      {overlay}
    </div>
  );
}
