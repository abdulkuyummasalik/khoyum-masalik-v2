// Generator gambar konten asli (sampul artikel + visual galeri) bergaya "Editorial Ink & Signal".
// Semua gambar dibuat dari HTML/SVG lalu dirender dengan Chromium milik Playwright, jadi tidak bergantung pada
// URL luar (tidak ada link mati) dan tipografinya sama dengan situs.
//   node scripts/gen-content-images.mjs
// Keluaran: public/content/blog/*.webp (+ -og.jpg 1200x630) dan public/content/gallery/*.webp (+ -og.jpg).
import { chromium } from "@playwright/test";
import sharp from "sharp";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "content");
const F = (p) => pathToFileURL(path.join(ROOT, p)).href;

const C = { ink: "#0d0d0e", ink2: "#17171a", line: "#2a2a2e", paper: "#f2eee5", mute: "#9c9a95", signal: "#ff5a1f", volt: "#d4ff3f", violet: "#8b6cff", mint: "#2fe0c0" };

const FONTS = `
@font-face{font-family:Jakarta;src:url('${F("public/fonts/plus-jakarta-sans-latin-wght-normal.woff2")}') format('woff2');font-weight:200 800}
@font-face{font-family:Mono;src:url('${F("public/fonts/jetbrains-mono-latin-wght-normal.woff2")}') format('woff2');font-weight:100 800}
@font-face{font-family:Anton;src:url('${F("scripts/assets/anton.woff2")}') format('woff2')}`;

// ── helper SVG ───────────────────────────────────────────────────────────
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const rect = (x, y, w, h, o = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 14}" fill="${o.fill ?? "none"}" stroke="${o.stroke ?? "none"}" stroke-width="${o.sw ?? 2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.op ? ` opacity="${o.op}"` : ""}/>`;
const text = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" fill="${o.fill ?? C.paper}" font-size="${o.size ?? 22}" font-family="${o.font ?? "Jakarta"}" font-weight="${o.w ?? 600}" text-anchor="${o.anchor ?? "start"}" letter-spacing="${o.ls ?? 0}"${o.op ? ` opacity="${o.op}"` : ""}>${o.font === "Anton" && !o.raw ? esc(s).toUpperCase() : esc(s)}</text>`;
const mono = (x, y, s, o = {}) => text(x, y, s.toUpperCase(), { font: "Mono", size: 15, ls: 2.2, fill: C.mute, w: 500, ...o });
const line = (x1, y1, x2, y2, o = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.cap ? ' stroke-linecap="round"' : ""}/>`;
const circle = (x, y, r, o = {}) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.fill ?? "none"}" stroke="${o.stroke ?? "none"}" stroke-width="${o.sw ?? 2}"${o.op ? ` opacity="${o.op}"` : ""}${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
const arrow = (x1, y1, x2, y2, col = C.mute) => {
  const a = Math.atan2(y2 - y1, x2 - x1), s = 11;
  const p = (d) => `${x2 - s * Math.cos(a + d)},${y2 - s * Math.sin(a + d)}`;
  return `${line(x1, y1, x2, y2, { stroke: col, sw: 3, cap: 1 })}<polygon points="${x2},${y2} ${p(0.45)} ${p(-0.45)}" fill="${col}"/>`;
};
const svg = (w, h, body, style = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="${style}">${body}</svg>`;
/** Chip bertepi: label di dalam kotak rounded. */
const chip = (x, y, label, o = {}) => {
  const w = o.w ?? Math.max(90, label.length * 13 + 40), h = o.h ?? 46;
  return rect(x, y, w, h, { r: h / 2, fill: o.fill ?? "none", stroke: o.stroke ?? C.line, sw: 2 }) + text(x + w / 2, y + h / 2 + 6, label, { size: o.size ?? 19, anchor: "middle", fill: o.color ?? C.paper, w: 600 });
};

// ── kerangka halaman ─────────────────────────────────────────────────────
const GRAIN = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
const page = (w, h, body, glow = "right") => `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
*{box-sizing:border-box;margin:0;padding:0}
body{width:${w}px;height:${h}px;overflow:hidden;position:relative;background:${C.ink};color:${C.paper};font-family:Jakarta,sans-serif}
.bg{position:absolute;inset:0;background:
 radial-gradient(900px 700px at ${glow === "right" ? "88% 10%" : glow === "left" ? "8% 95%" : "50% 40%"}, rgba(255,90,31,.20), transparent 62%),
 radial-gradient(700px 600px at ${glow === "right" ? "10% 100%" : "95% 90%"}, rgba(139,108,255,.10), transparent 60%),
 linear-gradient(${C.line}55 1px, transparent 1px) 0 0/80px 80px,
 linear-gradient(90deg, ${C.line}55 1px, transparent 1px) 0 0/80px 80px}
.grain{position:absolute;inset:0;opacity:.07;background:url("data:image/svg+xml;utf8,${encodeURIComponent(GRAIN)}")}
.abs{position:absolute}.mono{font-family:Mono;text-transform:uppercase;letter-spacing:.16em;font-weight:500;color:${C.mute}}
.disp{font-family:Anton;text-transform:uppercase;line-height:.94;letter-spacing:.005em}
.sig{color:${C.signal}}
</style></head><body><div class="bg"></div><div class="grain"></div>${body}</body></html>`;

const brand = (w, h, m = 80) => `
<div class="abs mono" style="left:${m}px;bottom:${m - 18}px;font-size:15px">Khoyum Masalik <span class="sig">●</span> abdulkuyummasalik.my.id</div>`;

/** Sampul artikel 1600x770: judul di kiri, ilustrasi di kanan. */
const blogCover = (n, kicker, titleHtml, art) =>
  page(1600, 770, `
<div class="abs mono" style="left:80px;top:62px;font-size:16px"><span class="sig">${String(n).padStart(2, "0")}</span> &nbsp;/&nbsp; Tulisan &nbsp;·&nbsp; ${esc(kicker)}</div>
<div class="abs disp" style="left:80px;top:150px;width:740px;font-size:86px">${titleHtml}</div>
<div class="abs" style="left:850px;top:120px">${art}</div>${brand(1600, 770)}`);

/** Gambar di situs (kartu dipotong rasio berbeda-beda): hanya ilustrasi, di tengah. */
const blogArt = (art) =>
  page(1600, 770, `<div class="abs" style="left:50%;top:53%;width:660px;height:560px;transform:translate(-50%,-50%) scale(.9)">${art}</div>`);

/** Visual galeri 1800x1800: konten di zona aman tengah (galeri memotong rasio 4:5 s.d. 1:1). */
const galleryTile = (art) =>
  page(1800, 1800, `<div class="abs" style="left:50%;top:44%;width:1500px;transform:translate(-50%,-50%) scale(.78);transform-origin:center">${art}</div>`, "left");

/** Kartu OG galeri 1200x630: judul di kiri, ilustrasi di kanan. */
const galleryOg = (n, kicker, titleHtml, art) =>
  page(1200, 630, `<div class="abs mono" style="left:64px;top:60px;font-size:15px"><span class="sig">${String(n).padStart(2, "0")}</span> / Galeri · ${esc(kicker)}</div><div class="abs disp" style="left:64px;top:130px;width:430px;font-size:74px">${titleHtml}</div><div class="abs" style="left:520px;top:50%;width:1500px;transform:translateY(-50%) scale(.43);transform-origin:left center">${art}</div><div class="abs mono" style="left:64px;bottom:46px;font-size:14px">Khoyum Masalik <span class="sig">●</span> abdulkuyummasalik.my.id</div>`, "left");

// ── ilustrasi artikel (kanvas 660 x 560) ─────────────────────────────────
const BLOG = [
  {
    slug: "migrasi-ibm-maximo-7-ke-9-persiapan-uat",
    kicker: "IBM Maximo",
    title: `Migrasi IBM Maximo 7 ke 9: <span class="sig">persiapan</span> sebelum UAT`,
    art: () => {
      const steps = ["Analisis gap", "Migrasi data", "SIT", "UAT", "Pelatihan pengguna"];
      let b = chip(0, 0, "MAXIMO 7", { w: 170, stroke: C.mute, color: C.mute }) + chip(490, 0, "MAS 9", { w: 170, fill: C.signal, stroke: C.signal, color: C.ink });
      b += arrow(180, 23, 480, 23, C.mute);
      steps.forEach((s, i) => {
        const y = 90 + i * 88, hi = s === "UAT";
        b += rect(0, y, 660, 70, { r: 18, fill: hi ? C.signal : C.ink2, stroke: hi ? C.signal : C.line });
        b += text(32, y + 44, String(i + 1).padStart(2, "0"), { font: "Mono", size: 18, fill: hi ? C.ink : C.signal, w: 600, ls: 2 });
        b += text(92, y + 44, s, { size: 28, w: 800, fill: hi ? C.ink : C.paper });
        b += text(628, y + 43, i < 4 ? "✓" : "→", { size: 26, anchor: "end", fill: hi ? C.ink : C.mute });
      });
      return svg(660, 560, b);
    },
  },
  {
    slug: "migrasi-backend-laravel-ke-go-echo-bertahap",
    kicker: "Backend",
    title: `Migrasi backend Laravel ke <span class="sig">Go (Echo)</span> secara bertahap`,
    art: () => {
      let b = rect(0, 0, 250, 110, { r: 20, fill: C.ink2, stroke: C.line }) + text(125, 66, "LARAVEL", { font: "Anton", size: 40, anchor: "middle", fill: C.mute, ls: 2 });
      b += rect(410, 0, 250, 110, { r: 20, fill: C.signal, stroke: C.signal }) + text(535, 66, "GO · ECHO", { font: "Anton", size: 40, anchor: "middle", fill: C.ink, ls: 2 });
      b += arrow(262, 55, 398, 55, C.paper);
      b += mono(330, 36, "rute", { anchor: "middle", size: 14 });
      const rows = [["Tahap 1", 15], ["Tahap 2", 45], ["Tahap 3", 80], ["Tahap 4", 100]];
      rows.forEach(([l, p], i) => {
        const y = 190 + i * 88;
        b += mono(0, y - 14, l);
        b += mono(660, y - 14, `${p}% Go`, { anchor: "end", fill: C.paper });
        b += rect(0, y, 660, 34, { r: 17, fill: C.ink2, stroke: C.line });
        b += rect(0, y, Math.max(34, 660 * p / 100), 34, { r: 17, fill: C.signal });
      });
      b += mono(0, 548, "Pindahkan satu modul sekali jalan, bandingkan hasilnya.", { size: 13, fill: C.mute });
      return svg(660, 560, b);
    },
  },
  {
    slug: "rbac-dan-audit-trail-sistem-operasional",
    kicker: "Keamanan",
    title: `RBAC dan <span class="sig">audit trail</span> untuk sistem operasional`,
    art: () => {
      const roles = ["Admin", "Manajer", "Operator", "Auditor"];
      const perms = ["Lihat", "Buat", "Ubah", "Hapus"];
      const m = [[1, 1, 1, 1], [1, 1, 1, 0], [1, 1, 0, 0], [1, 0, 0, 0]];
      let b = "";
      perms.forEach((p, j) => (b += mono(230 + j * 110 + 40, 28, p, { anchor: "middle", size: 14 })));
      roles.forEach((r, i) => {
        const y = 50 + i * 74;
        b += rect(0, y, 660, 60, { r: 16, fill: C.ink2, stroke: C.line });
        b += text(26, y + 39, r, { size: 24, w: 800 });
        perms.forEach((_, j) => {
          const cx = 270 + j * 110;
          b += m[i][j] ? circle(cx, y + 30, 14, { fill: C.signal }) : circle(cx, y + 30, 14, { stroke: C.line, sw: 3 });
        });
      });
      const log = [["09:14", "operator", "UBAH stok #118"], ["09:21", "manajer", "SETUJUI permintaan"], ["09:40", "admin", "BUAT pengguna"]];
      b += mono(0, 372, "Jejak audit (contoh)", { fill: C.signal, size: 14 });
      log.forEach(([t, u, a], i) => {
        const y = 392 + i * 52;
        b += rect(0, y, 660, 42, { r: 12, fill: "none", stroke: C.line, dash: "6 6" });
        b += text(20, y + 28, `${t}  ·  ${u}  ·  ${a}`, { font: "Mono", size: 17, w: 500, fill: C.paper });
      });
      return svg(660, 560, b);
    },
  },
  {
    slug: "presensi-wajah-dan-lokasi-face-api-leaflet",
    kicker: "Frontend",
    title: `Presensi <span class="sig">wajah</span> dan lokasi di web: Face-API + Leaflet`,
    art: () => {
      let b = "";
      // bingkai wajah dengan sudut
      const L = 150, T = 40, S = 300, k = 54;
      [[L, T, 1, 1], [L + S, T, -1, 1], [L, T + S, 1, -1], [L + S, T + S, -1, -1]].forEach(([x, y, dx, dy]) => {
        b += `<path d="M${x} ${y + dy * k} L${x} ${y} L${x + dx * k} ${y}" fill="none" stroke="${C.signal}" stroke-width="6" stroke-linecap="round"/>`;
      });
      b += `<ellipse cx="300" cy="190" rx="92" ry="118" fill="none" stroke="${C.line}" stroke-width="3"/>`;
      [[262, 160], [338, 160], [300, 200], [264, 250], [336, 250], [300, 262], [248, 190], [352, 190], [276, 118], [324, 118], [300, 100]].forEach(([x, y]) => (b += circle(x, y, 6, { fill: C.signal })));
      b += line(262, 160, 338, 160, { stroke: C.signal + "88" }) + line(264, 250, 336, 250, { stroke: C.signal + "88" }) + line(300, 100, 300, 262, { stroke: C.signal + "55", dash: "4 8" });
      b += mono(300, 372, "Wajah terdeteksi", { anchor: "middle", fill: C.paper, size: 15 });
      // geofence
      [150, 104, 60].forEach((r, i) => (b += circle(300, 470, r > 110 ? 80 : r === 104 ? 52 : 24, { stroke: i === 2 ? C.signal : C.line, sw: i === 2 ? 4 : 2, dash: i === 0 ? "8 8" : undefined, fill: i === 2 ? C.signal + "33" : "none" })));
      b += circle(300, 470, 8, { fill: C.signal });
      b += mono(420, 478, "Dalam radius kantor", { size: 14, fill: C.paper });
      b += mono(40, 478, "Lokasi", { size: 14 });
      return svg(660, 560, b);
    },
  },
  {
    slug: "menghindari-query-n-plus-1-eager-loading-laravel",
    kicker: "Laravel",
    title: `Menghindari query <span class="sig">N+1</span> di Laravel dengan eager loading`,
    art: () => {
      let b = mono(0, 24, "Tanpa eager loading", { size: 15, fill: C.paper }) + mono(660, 24, "1 + N query", { anchor: "end", size: 15, fill: C.mute });
      for (let i = 0; i < 100; i++) {
        const x = (i % 20) * 33, y = 44 + Math.floor(i / 20) * 33;
        b += rect(x, y, 26, 26, { r: 6, fill: i === 0 ? C.signal : C.line });
      }
      b += mono(0, 270, "Dengan with()", { size: 15, fill: C.paper }) + mono(660, 270, "2 query", { anchor: "end", size: 15, fill: C.mute });
      b += rect(0, 290, 26, 26, { r: 6, fill: C.signal }) + rect(33, 290, 26, 26, { r: 6, fill: C.signal });
      b += text(0, 450, "101", { font: "Anton", size: 120, fill: C.mute });
      b += arrow(250, 405, 330, 405, C.paper);
      b += text(350, 450, "2", { font: "Anton", size: 120, fill: C.signal });
      b += mono(0, 484, "Kueri pada daftar properti: sebelum → sesudah", { size: 13 });
      b += rect(0, 506, 660, 46, { r: 12, fill: C.ink2, stroke: C.line }) + text(20, 537, "Kos::with(['fasilitas', 'foto'])->get()", { font: "Mono", size: 18, w: 500, fill: C.paper });
      return svg(660, 560, b);
    },
  },
];

// ── visual galeri (kanvas 1500 x 880, mulai di y=560) ────────────────────
const GALLERY = [
  {
    slug: "sistem-warna-ink-signal",
    kicker: "Identitas visual",
    title: `Sistem warna <span class="sig">Ink &amp; Signal</span>`,
    art: () => {
      const sw = [["Ink", C.ink], ["Ink 2", C.ink2], ["Paper", C.paper], ["Signal", C.signal], ["Volt", C.volt], ["Violet", C.violet], ["Mint", C.mint]];
      let b = "";
      sw.forEach(([n, h], i) => {
        const w = i === 3 ? 330 : 188;
        const x = sw.slice(0, i).reduce((a, [, , ], j) => a + (j === 3 ? 330 : 188) + 6, 0);
        b += rect(x, 0, w, 640, { r: 26, fill: h, stroke: C.line });
        b += text(x + 22, 590, n, { size: 30, w: 800, fill: [C.paper, C.volt, C.mint].includes(h) ? C.ink : i === 0 || i === 1 ? C.paper : C.ink });
        b += text(x + 22, 622, h.toUpperCase(), { font: "Mono", size: 17, w: 500, fill: [C.paper, C.volt, C.mint, C.signal, C.violet].includes(h) ? C.ink : C.mute });
      });
      return svg(1500, 700, b);
    },
  },
  {
    slug: "tipografi-editorial",
    kicker: "Tipografi",
    title: `Tipografi <span class="sig">editorial</span>`,
    art: () => {
      let b = text(0, 520, "Aa", { font: "Anton", size: 620, fill: C.paper, raw: true });
      b += text(660, 190, "Anton", { font: "Anton", size: 120, fill: C.signal });
      b += mono(660, 236, "Judul — huruf kapital, rapat", { size: 17, fill: C.mute });
      b += text(660, 340, "Plus Jakarta Sans", { size: 58, w: 800 });
      b += text(660, 392, "Teks isi, label, dan navigasi.", { size: 30, w: 400, fill: C.mute });
      [400, 600, 800].forEach((w, i) => (b += text(660 + i * 280, 470, `Aa ${w}`, { size: 44, w })));
      b += text(660, 580, "JetBrains Mono", { font: "Mono", size: 40, w: 500, fill: C.signal });
      b += mono(660, 626, "0123456789  {}  []  =>  //", { size: 22, fill: C.mute });
      b += line(0, 680, 1500, 680);
      b += text(0, 760, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", { font: "Anton", size: 64, fill: C.line, ls: 6 });
      return svg(1500, 820, b);
    },
  },
  {
    slug: "arsitektur-sehati",
    kicker: "Arsitektur sistem",
    title: `Arsitektur <span class="sig">SEHATI</span>`,
    art: () => {
      let b = "";
      const node = (x, w, t, s, hi) => rect(x, 0, w, 190, { r: 26, fill: hi ? C.signal : C.ink2, stroke: hi ? C.signal : C.line }) + text(x + w / 2, 92, t, { font: "Anton", size: 48, anchor: "middle", fill: hi ? C.ink : C.paper, ls: 1.5 }) + text(x + w / 2, 140, s, { size: 22, anchor: "middle", w: 600, fill: hi ? C.ink : C.mute });
      b += node(0, 400, "DASHBOARD", "Antarmuka web") + node(550, 400, "API · ECHO", "Golang", true) + node(1100, 400, "POSTGRESQL", "Basis data relasional");
      b += arrow(408, 95, 542, 95, C.paper) + arrow(958, 95, 1092, 95, C.paper);
      b += mono(0, 262, "Modul operasional dapur", { size: 18, fill: C.paper });
      ["Produksi", "Logistik", "SDM", "Keuangan"].forEach((m, i) => (b += chip(i * 360, 290, m, { w: 340, h: 80, size: 28, fill: C.ink2 })));
      b += mono(0, 462, "Lintas modul", { size: 18, fill: C.paper });
      b += rect(0, 490, 1500, 90, { r: 20, fill: "none", stroke: C.signal, dash: "10 8" }) + text(40, 548, "RBAC  ·  Audit trail  ·  Pencatatan real-time", { size: 34, w: 800, fill: C.signal });
      b += mono(0, 650, "Proyek: SEHATI (Sehat dan Bergizi Terintegrasi)", { size: 17 });
      return svg(1500, 700, b);
    },
  },
  {
    slug: "alur-presensi-sentra",
    kicker: "Alur sistem",
    title: `Alur presensi <span class="sig">SENTRA</span>`,
    art: () => {
      const st = [["Kamera", "Ambil wajah"], ["Face-API", "Cocokkan wajah"], ["Leaflet", "Cek lokasi"], ["API", "Node · Express"], ["Dashboard", "Laporan"]];
      let b = `<path d="M100 430 C 330 80, 560 80, 750 430 S 1170 780, 1400 430" fill="none" stroke="${C.line}" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round"/>`;
      const pos = [[100, 430], [425, 230], [750, 430], [1075, 630], [1400, 430]];
      st.forEach(([t, s], i) => {
        const [x, y] = pos[i], hi = i === 1 || i === 2;
        b += circle(x, y, 70, { fill: hi ? C.signal : C.ink2, stroke: hi ? C.signal : C.line, sw: 3 });
        b += text(x, y + 8, String(i + 1).padStart(2, "0"), { font: "Anton", size: 44, anchor: "middle", fill: hi ? C.ink : C.paper });
        b += text(x, y + 120, t, { size: 32, w: 800, anchor: "middle" }) + mono(x, y + 154, s, { anchor: "middle", size: 15 });
      });
      b += mono(0, 880, "Presensi berbasis wajah dan lokasi, dengan dashboard pelaporan otomatis", { size: 17 });
      return svg(1500, 920, b);
    },
  },
  {
    slug: "jalur-migrasi-maximo",
    kicker: "Konsultasi enterprise",
    title: `Jalur <span class="sig">Maximo</span> 7 ke 9`,
    art: () => {
      const st = ["Analisis gap", "Migrasi data", "SIT", "UAT", "Pelatihan"];
      let b = "";
      st.forEach((s, i) => {
        const x = i * 300, h = 140 + i * 90, y = 640 - h, hi = s === "UAT";
        b += rect(x, y, 280, h, { r: 22, fill: hi ? C.signal : C.ink2, stroke: hi ? C.signal : C.line });
        b += text(x + 26, y + 58, String(i + 1).padStart(2, "0"), { font: "Mono", size: 22, w: 600, fill: hi ? C.ink : C.signal, ls: 2 });
        b += text(x + 26, y + 104, s, { size: 34, w: 800, fill: hi ? C.ink : C.paper });
      });
      b += chip(0, 700, "MAXIMO 7", { w: 200, stroke: C.mute, color: C.mute }) + arrow(215, 723, 1180, 723, C.mute) + chip(1200, 700, "MAS 9", { w: 200, fill: C.signal, stroke: C.signal, color: C.ink });
      return svg(1500, 780, b);
    },
  },
  {
    slug: "peta-stack-teknologi",
    kicker: "Teknologi",
    title: `Peta <span class="sig">stack</span> teknologi`,
    art: () => {
      const g = [
        ["Frontend", ["React", "Vue", "Flutter", "Tailwind CSS"], 0, 0],
        ["Backend", ["Go · Echo", "Laravel", "Node · Express", "FastAPI"], 760, 0],
        ["Data", ["PostgreSQL", "MySQL"], 0, 380],
        ["Enterprise", ["IBM Maximo MAS 9", "UAT & SIT", "Migrasi v7 → v9"], 760, 380],
      ];
      let b = "";
      g.forEach(([t, items, x, y], gi) => {
        const hi = gi === 3;
        b += rect(x, y, 740, 340, { r: 28, fill: hi ? C.signal + "22" : C.ink2, stroke: hi ? C.signal : C.line });
        b += text(x + 36, y + 82, t, { font: "Anton", size: 60, fill: hi ? C.signal : C.paper, ls: 1.5 });
        items.forEach((it, i) => (b += chip(x + 36 + (i % 2) * 340, y + 130 + Math.floor(i / 2) * 80, it, { w: it.length > 13 ? 330 : 300, h: 58, size: 24, stroke: hi ? C.signal : C.mute })));
      });
      return svg(1500, 740, b);
    },
  },
];

// ── render ───────────────────────────────────────────────────────────────
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "km-img-"));
const browser = await chromium.launch();
const ctx = await browser.newContext({ deviceScaleFactor: 1 });
const shot = async (html, w, h, name) => {
  const f = path.join(tmp, `${name}.html`);
  fs.writeFileSync(f, html);
  const p = await ctx.newPage();
  await p.setViewportSize({ width: w, height: h });
  await p.goto(pathToFileURL(f).href);
  await p.evaluate(() => document.fonts.ready);
  const buf = await p.screenshot({ type: "png" });
  await p.close();
  return buf;
};
const save = async (buf, dir, slug, ogBuf) => {
  fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  await sharp(buf).webp({ quality: 84 }).toFile(path.join(OUT, dir, `${slug}.webp`));
  await sharp(ogBuf).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(OUT, dir, `${slug}-og.jpg`));
  console.log(`ok  ${dir}/${slug}`);
};

for (const [i, b] of BLOG.entries()) {
  const art = b.art();
  const full = await shot(blogCover(i + 1, b.kicker, b.title, art), 1600, 770, `blog-og-${i}`);
  const og = await sharp(full).resize(1200, 630, { fit: "cover", position: "centre" }).png().toBuffer();
  await save(await shot(blogArt(art), 1600, 770, `blog-${i}`), "blog", b.slug, og);
}
for (const [i, g] of GALLERY.entries()) {
  const art = g.art();
  const og = await shot(galleryOg(i + 1, g.kicker, g.title, art), 1200, 630, `gal-og-${i}`);
  await save(await shot(galleryTile(art), 1800, 1800, `gal-${i}`), "gallery", g.slug, og);
}
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });
