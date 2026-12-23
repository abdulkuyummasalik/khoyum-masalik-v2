// Gambar Open Graph/Twitter 1200x630 yang dibangkitkan (judul + nama). Dipakai oleh berkas opengraph-image/twitter-image
// di tiap segmen. Font TTF lokal (satori tidak membaca woff2) dan logo wajah dibaca dari disk saat build.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { NAMES, SITE } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_TYPE = "image/png";

const asset = (p: string) => readFile(join(process.cwd(), p));
let cache: Promise<{ anton: Buffer; jakarta: Buffer; face: string }> | null = null;
const assets = () =>
  (cache ??= Promise.all([
    asset("src/assets/og/Anton-Regular.ttf"),
    asset("src/assets/og/PlusJakartaSans-600.ttf"),
    asset("public/logo-face.png"),
  ]).then(([anton, jakarta, face]) => ({ anton, jakarta, face: `data:image/png;base64,${face.toString("base64")}` })));

const titleSize = (t: string) => (t.length <= 28 ? 132 : t.length <= 56 ? 100 : t.length <= 90 ? 80 : 64);
const clip = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t);

export async function ogResponse(o: { kicker: string; title: string; subtitle?: string }) {
  const { anton, jakarta, face } = await assets();
  const title = clip(o.title, 110).toUpperCase();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", background: "#0d0d0e", color: "#f2eee5", fontFamily: "Jakarta", position: "relative" }}>
        <div style={{ position: "absolute", right: -160, top: -220, width: 620, height: 620, borderRadius: 620, background: "rgba(255,90,31,0.22)", display: "flex" }} />
        <div style={{ display: "flex", alignItems: "center", fontSize: 26, letterSpacing: 5, color: "#9c9a95", textTransform: "uppercase" }}>
          <div style={{ width: 16, height: 16, background: "#ff5a1f", marginRight: 18, display: "flex" }} />
          {o.kicker}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Anton", fontSize: titleSize(o.title), lineHeight: 1.02, display: "flex", flexWrap: "wrap" }}>{title}</div>
          {o.subtitle ? <div style={{ marginTop: 26, fontSize: 32, color: "#ff5a1f", display: "flex" }}>{o.subtitle}</div> : null}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <img alt="" src={face} width={72} height={72} style={{ borderRadius: 72, marginRight: 22 }} />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 32, display: "flex" }}>{NAMES.primary}</div>
              <div style={{ fontSize: 22, color: "#9c9a95", display: "flex" }}>{SITE.jobTitleFull}</div>
            </div>
          </div>
          <div style={{ fontSize: 24, color: "#9c9a95", display: "flex" }}>abdulkuyummasalik.my.id</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Anton", data: anton, style: "normal", weight: 400 },
        { name: "Jakarta", data: jakarta, style: "normal", weight: 600 },
      ],
    },
  );
}
