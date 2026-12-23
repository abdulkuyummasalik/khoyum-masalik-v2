import { parseArticle, splitInline } from "@/lib/article";

/** Teks dengan **tebal** dan `kode` sebagai elemen React. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {splitInline(text).map((p, i) =>
        p.t === "b" ? <strong key={i} className="font-extrabold">{p.v}</strong>
        : p.t === "code" ? <code key={i} className="rounded bg-paper-2 px-1.5 py-0.5 font-mono text-[0.85em]">{p.v}</code>
        : <span key={i}>{p.v}</span>,
      )}
    </>
  );
}

/** Tipografi artikel: lead serif, H2 Anton, pull-quote serif italic bergaris signal, daftar, blok kode mono. */
export function ArticleBody({ content }: { content: string[] | string | undefined }) {
  const blocks = parseArticle(content);
  if (!blocks.length) return <p className="text-paper-mute">Isi artikel belum tersedia.</p>;
  return (
    <div className="space-y-8 text-[17px] leading-[1.8] md:text-[19px]">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "h2":
            return <h2 key={i} id={b.id} className="font-display scroll-mt-28 pt-8 text-[clamp(1.9rem,3.6vw,48px)] leading-[1.05]">{b.text}</h2>;
          case "h3":
            return <h3 key={i} id={b.id} className="scroll-mt-28 pt-4 text-2xl font-extrabold">{b.text}</h3>;
          case "quote":
            return (
              <blockquote key={i} className="font-serif-i border-l-4 border-signal py-2 pl-6 text-[clamp(1.6rem,3.4vw,52px)] leading-[1.15]">
                {b.text}
              </blockquote>
            );
          case "list": {
            const L = b.ordered ? "ol" : "ul";
            return (
              <L key={i} className={`space-y-3 pl-6 ${b.ordered ? "list-decimal" : "list-disc"} marker:text-ink`}>
                {b.items.map((it, j) => (<li key={j}><Rich text={it} /></li>))}
              </L>
            );
          }
          case "code":
            return (
              <pre key={i} tabIndex={0} className="overflow-x-auto rounded-2xl bg-ink p-5 font-mono text-sm leading-relaxed text-paper">
                <code>{b.text}</code>
              </pre>
            );
          default:
            return b.lead ? (
              <p key={i} className="font-serif-i text-[clamp(1.5rem,2.4vw,34px)] leading-[1.3]"><Rich text={b.text} /></p>
            ) : (
              <p key={i}><Rich text={b.text} /></p>
            );
        }
      })}
    </div>
  );
}
