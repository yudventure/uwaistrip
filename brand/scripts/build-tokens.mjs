// Membuat tokens.json (sumber tunggal) dan tokens.css dari definisi di bawah.
// Jalankan: node brand/scripts/build-tokens.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TITLE = 'Uwais Raja Ampat Trip';

const color = [
  ['navy-900', '#061F3D', 'Laut Dalam. Latar footer, hero gelap, overlay foto, dan teks paling tegas. Teks putih/ivory di atasnya 14.9:1.'],
  ['navy-700', '#053264', 'Biru Uwais, warna utama logo. Judul, tombol utama, tautan, ikon aktif. Di atas `surface` 12.7:1; teks `on-navy` di atasnya 12.7:1.'],
  ['lagoon-600', '#2E5A75', 'Biru Laguna, dari air di logo. Warna pendukung: ikon, garis rute peta, badge Open Trip, cincin fokus. Teks di `surface` 7.4:1.'],
  ['lagoon-100', '#E3ECF2', 'Tint laguna untuk latar badge Open Trip, kotak info, dan baris tabel yang disorot. Teks `navy-700` di atasnya 10.7:1.'],
  ['gold-700', '#7A5A2C', 'Emas Tua. Satu-satunya emas untuk TEKS kecil di latar terang (eyebrow, label harga, badge Private Trip). Di `surface` 6.3:1, di `surface-ivory` 5.7:1.'],
  ['gold-500', '#AC8858', 'Emas Cendrawasih, emas logo. Aksen: garis ornamen, gelombang, ikon besar, bintang ulasan. Jangan untuk teks < 24px di latar terang (3.3:1).'],
  ['gold-300', '#D4BC91', 'Emas Pasir. Isi tombol emas (teks `navy-900`, 9.0:1) dan teks/ikon emas di atas `navy-700`/`navy-900` (6.9:1 / 9.0:1).'],
  ['gold-100', '#F3EADB', 'Tint emas untuk latar badge Private Trip, kartu testimoni, dan sorotan harga. Teks `gold-700`/`navy-700` di atasnya.'],
  ['surface', '#FFFFFF', 'Latar halaman utama dan kartu.'],
  ['surface-ivory', '#F7F3EA', 'Gading. Latar section selang-seling, panel booking, area formulir.'],
  ['surface-sand', '#EFE6D4', 'Pasir. Latar pemisah yang lebih hangat (footer atas, kartu di atas ivory). Teks `navy-700` 10.3:1.'],
  ['ink', '#14233A', 'Teks isi utama di `surface`, `surface-ivory`, `surface-sand` (≥ 13:1).'],
  ['ink-muted', '#55637A', 'Teks sekunder: meta trip, keterangan, placeholder. Di `surface` 6.1:1, di `surface-ivory` 5.5:1.'],
  ['line', '#DED7C8', 'Garis pemisah dan border kartu (dekoratif, bukan border kontrol).'],
  ['line-strong', '#8A8270', 'Border kontrol (input, stepper, chip tanggal) — 3.8:1 di `surface`, memenuhi 3:1 (3.4:1 di `surface-ivory`).'],
  ['on-navy', '#FFFFFF', 'Teks dan ikon di atas `navy-700`, `navy-900`, `lagoon-600`.'],
  ['on-navy-muted', '#BFCBDA', 'Teks sekunder di atas `navy-700` (7.7:1) dan `navy-900` (10.0:1).'],
  ['success', '#1E7A4C', 'Status kursi tersedia / pembayaran lunas. Selalu dengan kata ("Tersedia"). Di `surface` 5.3:1.'],
  ['success-soft', '#E3F2EA', 'Latar badge status sukses.'],
  ['warning', '#9A5B00', 'Status hampir penuh ("Sisa 3 kursi"), pengingat pelunasan. Di `surface` 5.4:1.'],
  ['warning-soft', '#FBEFD9', 'Latar badge status hampir penuh.'],
  ['danger', '#B3261E', 'Status penuh / error formulir. Selalu dengan kata ("Penuh"). Di `surface` 6.5:1.'],
  ['danger-soft', '#FBE5E3', 'Latar badge status penuh dan pesan error.'],
  ['whatsapp', '#0B7A45', 'Khusus tombol "Pesan via WhatsApp". Teks putih di atasnya 5.4:1 (lebih gelap dari hijau WhatsApp asli agar terbaca).'],
  ['focus-ring', '#2E5A75', 'Cincin fokus keyboard di latar terang: celah 2px warna latar, lalu cincin solid 2px (≥ 6.7:1 di `surface`/`surface-ivory`).'],
  ['focus-ring-on-navy', '#D4BC91', 'Cincin fokus di section `navy-700`/`navy-900` (6.9:1 / 9.0:1).'],
];

const tokens = {
  name: TITLE,
  version: 1,
  color: {
    themes: [{ id: 'terang', name: 'Terang' }],
    tokens: color.map(([name, value, usage]) => ({ name, value, usage })),
  },
  type: {
    fonts: [
      { family: 'Cinzel', file: 'fonts/Cinzel-latin.woff2', weight: '400 900', style: 'normal', unicodeRange: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' },
      { family: 'Cinzel', file: 'fonts/Cinzel-latin-ext.woff2', weight: '400 900', style: 'normal', unicodeRange: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF' },
      { family: 'Plus Jakarta Sans', file: 'fonts/PlusJakartaSans-latin.woff2', weight: '200 800', style: 'normal', unicodeRange: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' },
      { family: 'Plus Jakarta Sans', file: 'fonts/PlusJakartaSans-latin-ext.woff2', weight: '200 800', style: 'normal', unicodeRange: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF' },
      { family: 'Plus Jakarta Sans', file: 'fonts/PlusJakartaSans-latin-italic.woff2', weight: '200 800', style: 'italic' },
    ],
    families: {
      display: '"Cinzel", "Trajan Pro", Georgia, "Times New Roman", serif',
      sans: '"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    },
    groups: [
      {
        name: 'Display (Cinzel)', family: 'display', styles: [
          { name: 'display-xl', fontSize: '56px', lineHeight: '60px', fontWeight: 600, letterSpacing: '0.01em', sample: 'Raja Ampat Menanti', usage: 'Judul hero, satu per halaman. Maks. 6 kata. Mobile turun ke `display-lg`.' },
          { name: 'display-lg', fontSize: '40px', lineHeight: '46px', fontWeight: 600, letterSpacing: '0.01em', sample: 'Open Trip 2027', usage: 'Judul section utama dan judul halaman trip.' },
          { name: 'display-md', fontSize: '28px', lineHeight: '34px', fontWeight: 600, letterSpacing: '0.01em', sample: 'Jadwal Keberangkatan', usage: 'Judul subsection, judul post Instagram.' },
          { name: 'eyebrow', fontSize: '13px', lineHeight: '16px', fontWeight: 600, letterSpacing: '0.18em', sample: 'RAJA AMPAT TRIP', usage: 'Label kecil di atas judul display, gema tagline logo. Huruf kapital, warna `gold-700` (terang) atau `gold-300` (navy).' },
        ],
      },
      {
        name: 'Teks (Plus Jakarta Sans)', family: 'sans', styles: [
          { name: 'heading-lg', fontSize: '24px', lineHeight: '32px', fontWeight: 700, sample: 'Open Trip Wayag & Piaynemo', usage: 'Judul kartu besar, nama trip di panel booking.' },
          { name: 'heading-md', fontSize: '20px', lineHeight: '28px', fontWeight: 700, sample: 'Hari 2 — Wayag', usage: 'Judul kartu trip, hari itinerary.' },
          { name: 'heading-sm', fontSize: '17px', lineHeight: '24px', fontWeight: 700, sample: 'Termasuk dalam paket', usage: 'Judul blok kecil, pertanyaan FAQ.' },
          { name: 'body-lg', fontSize: '18px', lineHeight: '28px', fontWeight: 400, sample: 'Empat hari menyusuri gugusan karst dan laut terjernih di Papua Barat Daya.', usage: 'Paragraf pembuka (lead) di bawah judul.' },
          { name: 'body', fontSize: '16px', lineHeight: '26px', fontWeight: 400, sample: 'Penjemputan di Bandara Domine Eduard Osok, Sorong, lalu menyeberang ke Waisai.', usage: 'Teks isi standar. Ukuran minimum untuk paragraf.' },
          { name: 'body-sm', fontSize: '14px', lineHeight: '22px', fontWeight: 400, sample: 'Harga belum termasuk tiket pesawat ke Sorong.', usage: 'Keterangan, catatan kaki, meta kartu.' },
          { name: 'label', fontSize: '14px', lineHeight: '20px', fontWeight: 600, sample: 'Pilih tanggal', usage: 'Label tombol kecil, label formulir, chip.' },
          { name: 'caption', fontSize: '12px', lineHeight: '16px', fontWeight: 600, letterSpacing: '0.02em', sample: 'Sisa 3 kursi', usage: 'Badge dan teks terkecil. Jangan di bawah 12px.' },
          { name: 'price', fontSize: '24px', lineHeight: '30px', fontWeight: 800, sample: 'Rp 6.950.000', usage: 'Harga utama di kartu dan panel booking, angka tabular. Diikuti "/orang" dalam `body-sm`.' },
        ],
      },
    ],
  },
  spacing: {
    tokens: [
      ['space-1', '4px', 'Jarak ikon–teks di badge.'],
      ['space-2', '8px', 'Jarak antar chip dan elemen kecil.'],
      ['space-3', '12px', 'Padding badge horizontal, jarak baris meta.'],
      ['space-4', '16px', 'Padding kartu mobile, margin layar mobile.'],
      ['space-5', '20px', 'Padding kartu desktop.'],
      ['space-6', '24px', 'Gutter grid, jarak antar kartu.'],
      ['space-8', '32px', 'Jarak judul ke konten.'],
      ['space-12', '48px', 'Padding section mobile.'],
      ['space-16', '64px', 'Padding section tablet.'],
      ['space-24', '96px', 'Padding section desktop.'],
    ].map(([name, value, usage]) => ({ name, value, usage })),
  },
  radius: {
    tokens: [
      ['radius-sm', '6px', 'Badge, tooltip, input kecil.'],
      ['radius-md', '10px', 'Tombol, input, chip tanggal.'],
      ['radius-lg', '16px', 'Kartu trip, panel booking, modal.'],
      ['radius-xl', '28px', 'Gambar fitur dan sudut bawah "Bingkai U".'],
      ['radius-full', '999px', 'Tombol WhatsApp melayang, avatar, pill filter.'],
    ].map(([name, value, usage]) => ({ name, value, usage })),
  },
  shadow: {
    tokens: [
      ['shadow-sm', '0 1px 2px rgba(6, 31, 61, 0.08)', 'Tombol dan input saat ditekan; garis bawah header saat scroll.'],
      ['shadow-md', '0 8px 24px rgba(6, 31, 61, 0.12)', 'Kartu saat hover, dropdown, panel booking sticky.'],
      ['shadow-lg', '0 18px 48px rgba(6, 31, 61, 0.20)', 'Modal, bottom sheet mobile, tombol WhatsApp melayang.'],
    ].map(([name, value, usage]) => ({ name, value, usage })),
  },
};

writeFileSync(join(root, 'tokens.json'), JSON.stringify(tokens, null, 2) + '\n');

// ---- tokens.css, laid out like the compiled form ----
const L = [];
L.push(`/* ${TITLE} — generated from tokens.json */`);
L.push(`:root, [data-theme="terang"] {`);
for (const t of tokens.color.tokens) L.push(`  --${t.name}: ${t.value.toLowerCase()};`);
for (const t of tokens.shadow.tokens) L.push(`  --${t.name}: ${t.value};`);
L.push('}');
L.push(':root {');
for (const t of tokens.spacing.tokens) L.push(`  --${t.name}: ${t.value};`);
for (const t of tokens.radius.tokens) L.push(`  --${t.name}: ${t.value};`);
for (const [k, v] of Object.entries(tokens.type.families)) L.push(`  --font-${k}: ${v};`);
L.push('}');
for (const g of tokens.type.groups) for (const s of g.styles) {
  const fam = s.family || g.family;
  L.push(`.${s.name} { font-family: var(--font-${fam}); font-size: ${s.fontSize}; line-height: ${s.lineHeight}; font-weight: ${s.fontWeight};${s.letterSpacing ? ` letter-spacing: ${s.letterSpacing};` : ''} }`);
}
for (const f of tokens.type.fonts) {
  L.push(`@font-face { font-family: "${f.family}"; src: url("${f.file}") format("woff2"); font-weight: ${f.weight}; font-style: ${f.style || 'normal'}; font-display: swap;${f.unicodeRange ? ` unicode-range: ${f.unicodeRange};` : ''} }`);
}
writeFileSync(join(root, 'tokens.css'), L.join('\n') + '\n');
console.log('tokens.json + tokens.css ditulis');
