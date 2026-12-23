/** Kerangka pemuatan untuk halaman daftar/detail (bentuk mirip konten asli, tanpa animasi saat reduced-motion). */
export function PageSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="container-km pb-24 pt-36 md:pt-44" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Memuat…</span>
      <div className="km-skel h-4 w-40 rounded-full" />
      <div className="km-skel mt-8 h-[clamp(4rem,12vw,9rem)] w-full max-w-4xl rounded-2xl" />
      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="space-y-4">
            <div className="km-skel aspect-[424/300] rounded-[20px]" />
            <div className="km-skel h-3 w-24 rounded-full" />
            <div className="km-skel h-7 w-4/5 rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
