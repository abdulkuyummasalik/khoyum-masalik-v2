/** Topbar section: kotak signal 10px + label mono "(01) Tentang", meta di kanan, garis tipis di bawah. */
export function Topbar({
  index,
  label,
  meta,
  tone = "dark",
}: {
  index: number;
  label: string;
  meta?: string;
  tone?: "dark" | "light" | "signal";
}) {
  const line = tone === "dark" ? "border-line" : tone === "light" ? "border-paper-line" : "border-ink/30";
  const square = tone === "signal" ? "bg-ink" : "bg-signal";
  return (
    <div className={`flex items-center justify-between border-b pb-4 ${line}`}>
      <p className="label-mono flex items-center gap-3">
        <span className={`inline-block h-2.5 w-2.5 ${square}`} aria-hidden />
        <span>
          ({String(index).padStart(2, "0")}) {label}
        </span>
      </p>
      {meta && <p className={`label-mono ${tone === "signal" ? "" : "opacity-70"}`}>{meta}</p>}
    </div>
  );
}
