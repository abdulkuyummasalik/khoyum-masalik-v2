// Membuat set logo bulat dari public/km.png (potret transparan): favicon, ikon PWA, apple-touch-icon, avatar navbar.
// Jalankan: node scripts/make-logo.mjs  (butuh sharp, sudah ikut dependensi Next). Hanya menulis ke public/.
import fs from "node:fs";
import sharp from "sharp";

const SRC = "public/km.png"; // 531x708, latar transparan
const SIGNAL = "#ff5a1f";
const portrait = await sharp(SRC).ensureAlpha().toBuffer();
const HEAD_X = 268; // pusat wajah (px pada sumber)

/** crop: lebar kotak potret yang dipakai; top: sisi atas kotak. Semakin kecil = semakin dekat ke wajah. */
async function face(size, { crop, top, shift = 0 }) {
  const left = Math.max(0, Math.round(HEAD_X - crop / 2));
  const img = await sharp(portrait)
    .extract({ left, top, width: Math.min(crop, 531 - left), height: crop })
    .resize(size, size, { fit: "cover" })
    .toBuffer();
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><defs>
    <radialGradient id="g" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#ff8a55"/><stop offset=".55" stop-color="${SIGNAL}"/><stop offset="1" stop-color="#d9430e"/></radialGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  return sharp(bg).composite([{ input: img, top: shift, left: 0 }]).png().toBuffer();
}
const circle = (size, ring = 0) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - ring / 2}" fill="#fff"/></svg>`);
const ringSvg = (size, w, color) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - w / 2}" fill="none" stroke="${color}" stroke-width="${w}"/></svg>`);

/** Ikon bulat dengan sudut transparan (favicon, ikon "any"). */
async function round(size, opts, ringPx = 0) {
  const base = await face(size, opts);
  let out = sharp(base).composite([{ input: circle(size), blend: "dest-in" }]);
  if (ringPx) out = sharp(await out.png().toBuffer()).composite([{ input: ringSvg(size, ringPx, "#0d0d0e") }]);
  return out.png().toBuffer();
}
/** Ikon persegi penuh (tanpa transparansi) untuk apple-touch-icon dan maskable: sistem yang memotongnya sendiri. */
const full = (size, opts) => face(size, opts);

const TIGHT = { crop: 330, top: 6 }; // favicon kecil: wajah memenuhi lingkaran
const NORMAL = { crop: 400, top: 6 }; // avatar dan ikon besar: kepala dan bahu

const write = (name, buf) => { fs.writeFileSync(`public/${name}`, buf); console.log(name, buf.length, "bytes"); };

for (const s of [16, 32, 48]) write(`favicon-${s}.png`, await round(s * 4, TIGHT).then((b) => sharp(b).resize(s, s, { kernel: "lanczos3" }).png({ palette: false }).toBuffer()));
write("icon-192.png", await round(192, NORMAL));
write("icon-512.png", await round(512, NORMAL));
write("apple-touch-icon.png", await full(180, NORMAL));
// Maskable: gradien penuh, potret transparan diletakkan di bawah-tengah dalam zona aman (tanpa kotak terlihat)
{
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><defs><radialGradient id="g" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#ff8a55"/><stop offset=".55" stop-color="${SIGNAL}"/><stop offset="1" stop-color="#d9430e"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  const left = Math.round(HEAD_X - 215);
  const person = await sharp(portrait).extract({ left, top: 6, width: 430, height: 430 }).resize(380, 380).png().toBuffer();
  write("icon-maskable-512.png", await sharp(bg).composite([{ input: person, top: 132, left: 66 }]).png().toBuffer());
}
// Avatar logo untuk Navbar/JSON-LD (bulat, transparan di sudut)
write("logo-face.png", await round(512, NORMAL));
write("logo-face.webp", await sharp(await round(160, { crop: 330, top: 4 })).webp({ quality: 90 }).toBuffer());

// favicon.ico (PNG tertanam 16/32/48)
const pngs = await Promise.all([16, 32, 48].map((s) => sharp(`public/favicon-${s}.png`).png().toBuffer()));
const head = Buffer.alloc(6); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
let offset = 6 + 16 * pngs.length;
const dir = pngs.map((p, i) => { const s = [16, 32, 48][i]; const e = Buffer.alloc(16); e[0] = s; e[1] = s; e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(p.length, 8); e.writeUInt32LE(offset, 12); offset += p.length; return e; });
write("favicon.ico", Buffer.concat([head, ...dir, ...pngs]));
