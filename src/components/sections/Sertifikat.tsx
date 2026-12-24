import { Button } from "@/components/ui/Button";
import { ParallaxLayer } from "@/components/motion/ParallaxLayer";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Topbar } from "@/components/ui/Topbar";
import { cvDownloadUrl, cvUrl, getCertificates, getLanding } from "@/lib/content";

const yearOf = (v?: string) => {
  const d = v ? new Date(v) : null;
  return d && !Number.isNaN(d.getTime()) ? String(d.getFullYear()) : "";
};

export async function Sertifikat({ index = 6 }: { index?: number } = {}) {
  const [certs, landing] = await Promise.all([getCertificates(), getLanding()]);
  const view = cvUrl(landing);
  const download = cvDownloadUrl(landing);

  // Tanpa data sertifikat maupun CV, seluruh section disembunyikan (tidak ada placeholder di produksi).
  if (!certs.length && !view) return null;

  return (
    <section id="sertifikat" data-m="layers" className="relative overflow-clip bg-paper py-24 text-ink md:py-36">
      <ParallaxLayer decor depth={-0.5} rotate={30} lite className="absolute -right-28 top-20 h-[340px] w-[340px] rounded-full border border-ink/10" />
      <div className="container-km relative">
        <Topbar index={index} label="Sertifikat & CV" meta={certs.length ? `${certs.length} sertifikat` : undefined} tone="light" />
        <ParallaxLayer depth={0.28} lite>
          <SplitHeading
            parts={[{ text: "Sertifikat" }, { text: "& CV", kind: "italic" }]}
            className="mt-12 text-[clamp(3.5rem,10.8vw,156px)] md:mt-16"
          />
        </ParallaxLayer>

        {certs.length > 0 && (
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 md:mt-20">
            {certs.slice(0, 4).map((c, i) => (
              <li key={c.id} className="flex min-h-[280px] flex-col rounded-3xl bg-paper-2 p-6">
                <div className="label-mono flex justify-between text-paper-mute">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span>{yearOf(c.tanggal_didapatkan)}</span>
                </div>
                <h3 className="font-display mt-6 text-[clamp(1.5rem,2vw,30px)] leading-[1.05]">{c.nama}</h3>
                {c.kategori && <p className="mt-2 text-sm font-semibold text-paper-mute">{c.kategori}</p>}
                {(c.link || c.gambar) && (
                  <a
                    href={c.link || c.gambar}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex min-h-11 items-center pt-6 font-semibold underline decoration-signal decoration-2 underline-offset-4"
                  >
                    Lihat kredensial →
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}

        {view && (
          <div className="relative mt-12 overflow-hidden rounded-[32px] bg-ink p-8 text-paper md:mt-16 md:p-14">
            <div
              className="pointer-events-none absolute -bottom-28 -right-28 h-[280px] w-[280px] rounded-full bg-signal md:-right-10 md:bottom-auto md:top-1/2 md:h-[460px] md:w-[460px] md:-translate-y-1/2"
              aria-hidden
            />
            <div className="relative max-w-xl">
              <p className="label-mono text-mute">Curriculum vitae</p>
              <h3 className="font-display mt-4 text-[clamp(2.75rem,6vw,88px)]">
                Curriculum <span className="font-serif-i text-signal">vitae</span>
              </h3>
              <p className="mt-5 text-mute">Ringkasan pengalaman, keahlian, dan pendidikan dalam satu dokumen.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                {download && (
                  <Button href={download} variant="acc" large data-magnetic target="_blank" rel="noopener noreferrer">Unduh PDF</Button>
                )}
                <Button href={view} variant="ghost-d" large data-magnetic target="_blank" rel="noopener noreferrer">Lihat online</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
