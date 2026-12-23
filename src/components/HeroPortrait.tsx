import Image from "next/image";

/** Portrait hero: foto PNG/WebP tanpa background bila ada, fallback ke siluet SVG. */
export function HeroPortrait({ src, alt }: { src?: string; alt: string }) {
  if (!src) {
    return (
      <svg viewBox="0 0 400 520" role="img" aria-label={alt} className="h-full w-full" preserveAspectRatio="xMidYMax meet">
        <defs>
          <linearGradient id="sil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a2a2e" />
            <stop offset="1" stopColor="#17171a" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="150" r="78" fill="url(#sil)" />
        <path d="M40 520c0-110 70-190 160-190s160 80 160 190z" fill="url(#sil)" />
      </svg>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={531}
      height={708}
      priority
      fetchPriority="high"
      sizes="(min-width: 768px) 50vw, 90vw"
      className="h-full w-full max-w-none object-contain object-bottom"
    />
  );
}
