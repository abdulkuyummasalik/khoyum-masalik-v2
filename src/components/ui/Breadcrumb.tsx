import Link from "next/link";

/** Breadcrumb mono di atas judul halaman. Item terakhir = halaman aktif (bukan link). */
export function Breadcrumb({ items, className = "" }: { items: { label: string; href?: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={`label-mono ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((it, i) => (
          <li key={it.label} className="flex min-w-0 items-center gap-2">
            {i > 0 && <span aria-hidden className="opacity-50">/</span>}
            {it.href ? (
              <Link href={it.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{it.label}</Link>
            ) : (
              <span aria-current="page" className="max-w-[16rem] truncate sm:max-w-md">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
