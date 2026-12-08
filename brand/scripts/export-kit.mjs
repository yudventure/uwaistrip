// Ekspor aset brand siap pakai untuk paket ZIP klien:
// logo (PNG/SVG), palet (TXT/ASE/CSS/JSON), grafis (SVG/PNG).
// Font TTF dan lisensinya diunduh terpisah (lihat brand/presentasi/README.md).
//
//   node brand/scripts/export-kit.mjs <folder-keluaran>
//
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const here = path.dirname(fileURLToPath(import.meta.url));
const BRAND = path.resolve(here, '..');
const OUT = path.resolve(process.argv[2] || 'kit/Uwais-Brand-Identity');
const tokens = JSON.parse(fs.readFileSync(path.join(BRAND, 'tokens.json'), 'utf8'));

const mk = (...p) => { const d = path.join(OUT, ...p); fs.mkdirSync(d, { recursive: true }); return d; };
const cp = (from, ...to) => fs.copyFileSync(path.join(BRAND, from), path.join(OUT, ...to));

// ---------- 01 Logo ----------
const L = 'assets/Logo/';
const dUtama = mk('01-Logo', '01-Logo-Utama');
cp(L + 'uwais-logo-original.png', '01-Logo', '01-Logo-Utama', 'uwais-logo-utama-asli-1080.png');
cp(L + 'uwais-logo-primary.png', '01-Logo', '01-Logo-Utama', 'uwais-logo-utama-905.png');
cp(L + 'uwais-logo-mark.png', '01-Logo', '01-Logo-Utama', 'uwais-logo-mark-810.png');

const svgJobs = [
  // [sumber, folder, nama dasar, lebar PNG...]
  ['uwais-logo-horizontal.svg', '02-Logo-Horizontal', 'uwais-logo-horizontal', [1200, 2400]],
  ['uwais-logo-horizontal-reverse.svg', '02-Logo-Horizontal', 'uwais-logo-horizontal-reverse', [1200, 2400]],
  ['uwais-wordmark.svg', '03-Wordmark', 'uwais-wordmark', [1200, 2400]],
  ['uwais-wordmark-reverse.svg', '03-Wordmark', 'uwais-wordmark-reverse', [1200, 2400]],
  ['uwais-monogram.svg', '04-Monogram', 'uwais-monogram', [512, 1024]],
  ['uwais-monogram-navy.svg', '04-Monogram', 'uwais-monogram-navy', [512, 1024]],
  ['uwais-monogram-ivory.svg', '04-Monogram', 'uwais-monogram-ivory', [512, 1024]],
];
const grafisJobs = [
  ['wave-divider.svg', 'wave-divider', [2880]],
  ['ornament-divider.svg', 'ornament-divider', [1280]],
  ['uwais-scene.svg', 'uwais-scene', [1920]],
];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

function viewBox(svg) {
  const m = svg.match(/viewBox="([\d.\s-]+)"/);
  const [, , w, h] = m[1].trim().split(/\s+/).map(Number);
  return { w, h };
}

async function svgToPng(svgFile, pngFile, width, { bg = null, pad = 0 } = {}) {
  const svg = fs.readFileSync(svgFile, 'utf8');
  const { w, h } = viewBox(svg);
  const height = Math.round((width * h) / w);
  const W = width + pad * 2, H = height + pad * 2;
  await page.setViewportSize({ width: W, height: H });
  const uri = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
  await page.setContent(`<html><body style="margin:0;background:${bg || 'transparent'}">
    <img src="${uri}" style="display:block;width:${width}px;height:${height}px;margin:${pad}px"></body></html>`);
  await page.waitForFunction(() => document.images[0].complete);
  await page.screenshot({ path: pngFile, omitBackground: !bg, clip: { x: 0, y: 0, width: W, height: H } });
}

for (const [src, folder, base, widths] of svgJobs) {
  const d = mk('01-Logo', folder);
  fs.copyFileSync(path.join(BRAND, L, src), path.join(d, src));
  for (const w of widths) await svgToPng(path.join(BRAND, L, src), path.join(d, `${base}-${w}.png`), w);
}

// Favicon dan foto profil dari monogram.
const dMono = mk('01-Logo', '04-Monogram');
await svgToPng(path.join(BRAND, L, 'uwais-monogram.svg'), path.join(dMono, 'favicon-32.png'), 32);
await svgToPng(path.join(BRAND, L, 'uwais-monogram.svg'), path.join(dMono, 'favicon-192.png'), 192);
await svgToPng(path.join(BRAND, L, 'uwais-monogram-navy.svg'), path.join(dMono, 'apple-touch-icon-180.png'), 180);
await svgToPng(path.join(BRAND, L, 'uwais-monogram.svg'), path.join(dMono, 'foto-profil-1080.png'), 760, { bg: '#F7F3EA', pad: 160 });

// ---------- 04 Grafis ----------
const dG = mk('04-Grafis');
for (const [src, base, widths] of grafisJobs) {
  fs.copyFileSync(path.join(BRAND, 'assets/Grafis', src), path.join(dG, src));
  for (const w of widths) await svgToPng(path.join(BRAND, 'assets/Grafis', src), path.join(dG, `${base}-${w}.png`), w);
}

await browser.close();

// ---------- 02 Warna ----------
const dW = mk('02-Warna');
const names = {
  'navy-900': 'Laut Dalam', 'navy-700': 'Biru Uwais', 'lagoon-600': 'Biru Laguna', 'lagoon-100': 'Laguna Muda',
  'gold-700': 'Emas Tua', 'gold-500': 'Emas Cendrawasih', 'gold-300': 'Emas Pasir', 'gold-100': 'Emas Muda',
  'surface': 'Putih', 'surface-ivory': 'Gading', 'surface-sand': 'Pasir', 'ink': 'Tinta', 'ink-muted': 'Tinta Pudar',
};
const brandOrder = ['navy-900', 'navy-700', 'lagoon-600', 'lagoon-100', 'gold-700', 'gold-500', 'gold-300', 'gold-100', 'surface', 'surface-ivory', 'surface-sand', 'ink', 'ink-muted'];
const byName = Object.fromEntries(tokens.color.tokens.map(t => [t.name, t]));
const hexOf = t => (typeof t.value === 'string' ? t.value : Object.values(t.value)[0]).toUpperCase();
const rgbOf = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
function cmykOf([r, g, b]) {
  const R = r / 255, G = g / 255, B = b / 255, K = 1 - Math.max(R, G, B);
  if (K >= 1) return [0, 0, 0, 100];
  const c = v => Math.round(((1 - v - K) / (1 - K)) * 100);
  return [c(R), c(G), c(B), Math.round(K * 100)];
}

const pad = (s, n) => String(s).padEnd(n);
let txt = 'PALET WARNA UWAIS RAJA AMPAT TRIP\n=================================\n\n';
txt += 'Komposisi 60-30-10: 60% terang (Putih, Gading), 30% biru (Biru Uwais, Laut Dalam, Biru Laguna), 10% emas.\n';
txt += 'CMYK di bawah adalah konversi perkiraan dari RGB. Untuk cetak, minta percetakan membuat proof\n';
txt += 'atau mencocokkan ke Pantone, lalu catat hasilnya di berkas ini.\n\n';
const row = (t) => {
  const hex = hexOf(t), rgb = rgbOf(hex), cmyk = cmykOf(rgb);
  return pad(t.name, 20) + pad(names[t.name] || '', 20) + pad(hex, 10) + pad(`RGB ${rgb.join(' ')}`, 18) + pad(`CMYK ${cmyk.join(' ')}`, 22) + (t.usage || '') + '\n';
};
txt += 'WARNA BRAND\n' + pad('Token', 20) + pad('Nama', 20) + pad('HEX', 10) + pad('RGB', 18) + pad('CMYK (perkiraan)', 22) + 'Peran\n';
for (const n of brandOrder) txt += row(byName[n]);
txt += '\nWARNA ANTARMUKA (website)\n';
for (const t of tokens.color.tokens) if (!brandOrder.includes(t.name)) txt += row(t);
fs.writeFileSync(path.join(dW, 'palet-warna.txt'), txt);

// Adobe Swatch Exchange (Illustrator, Photoshop, InDesign, Affinity).
function ase(groups) {
  const parts = [];
  const u16 = n => { const b = Buffer.alloc(2); b.writeUInt16BE(n); return b; };
  const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; };
  const f32 = n => { const b = Buffer.alloc(4); b.writeFloatBE(n); return b; };
  const str = s => { const b = Buffer.alloc((s.length + 1) * 2); for (let i = 0; i < s.length; i++) b.writeUInt16BE(s.charCodeAt(i), i * 2); return Buffer.concat([u16(s.length + 1), b]); };
  let count = 0;
  for (const g of groups) {
    const gname = str(g.name);
    parts.push(u16(0xC001), u32(gname.length), gname); count++;
    for (const [name, hex] of g.colors) {
      const [r, gg, b] = rgbOf(hex);
      const body = Buffer.concat([str(name), Buffer.from('RGB '), f32(r / 255), f32(gg / 255), f32(b / 255), u16(0)]);
      parts.push(u16(0x0001), u32(body.length), body); count++;
    }
    parts.push(u16(0xC002), u32(0)); count++;
  }
  return Buffer.concat([Buffer.from('ASEF'), u16(1), u16(0), u32(count), ...parts]);
}
fs.writeFileSync(path.join(dW, 'Uwais-Palet.ase'), ase([
  { name: 'Uwais - Brand', colors: brandOrder.map(n => [`${names[n]} ${hexOf(byName[n])}`, hexOf(byName[n])]) },
  { name: 'Uwais - Antarmuka', colors: tokens.color.tokens.filter(t => !brandOrder.includes(t.name)).map(t => [`${t.name} ${hexOf(t)}`, hexOf(t)]) },
]));
cp('tokens.css', '02-Warna', 'tokens.css');
cp('tokens.json', '02-Warna', 'tokens.json');

console.log('ekspor selesai →', OUT);
