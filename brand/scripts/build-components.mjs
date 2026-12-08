// Membuat components/bundle.css dan preview.html tiap komponen.
// Jalankan: node brand/scripts/build-components.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const blob = JSON.parse(readFileSync(join(root, 'assets/blob-ids.json'), 'utf8'));
const B = (k) => `/_blob/${blob[k]}`;

const sceneSvg = readFileSync(join(root, 'assets/Grafis/uwais-scene.svg'), 'utf8').replace(/\n/g, '').replace(/"/g, "'");
const sceneUri = `data:image/svg+xml,${encodeURIComponent(sceneSvg)}`;

// Lucide icons (ISC) + WhatsApp glyph (Simple Icons, CC0)
const icon = (body, size = 16) => `<svg class="uw-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const I = {
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-10 6L2 7"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/>',
};
const wa = (size = 18) => `<svg class="uw-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>`;

const css = `/* Uwais Raja Ampat Trip — komponen website. Muat setelah tokens.css. */
body { margin: 0; font-family: var(--font-sans); color: var(--ink); background: var(--surface); -webkit-font-smoothing: antialiased; }
.uw-pad { padding: var(--space-6); }
.uw-row { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; }
.uw-stack { display: grid; gap: var(--space-4); }
.uw-note { font: 500 12px/16px var(--font-sans); color: var(--ink-muted); margin: 0; }
.uw-icon { flex: none; }
.uw-on-navy { background: var(--navy-700); color: var(--on-navy); }
.uw-on-navy-deep { background: var(--navy-900); color: var(--on-navy); }

/* Button */
.uw-btn { box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); min-height: 48px; padding: 0 var(--space-5); border-radius: var(--radius-md); border: 1.5px solid transparent; font: 600 16px/1.2 var(--font-sans); text-decoration: none; cursor: pointer; white-space: nowrap; transition: background-color .15s ease-out, box-shadow .15s ease-out, transform .15s ease-out; }
.uw-btn:active { transform: translateY(1px); box-shadow: var(--shadow-sm); }
.uw-btn:focus-visible { outline: none; box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--focus-ring); }
.uw-on-navy .uw-btn:focus-visible, .uw-on-navy-deep .uw-btn:focus-visible { box-shadow: 0 0 0 2px var(--navy-700), 0 0 0 4px var(--focus-ring-on-navy); }
.uw-btn--primary { background: var(--navy-700); color: var(--on-navy); }
.uw-btn--primary:hover { background: var(--navy-900); }
.uw-btn--gold { background: var(--gold-300); color: var(--navy-900); }
.uw-btn--gold:hover { background: var(--gold-500); }
.uw-btn--outline { background: transparent; color: var(--navy-700); border-color: var(--navy-700); }
.uw-btn--outline:hover { background: var(--lagoon-100); }
.uw-btn--ghost { background: transparent; color: var(--on-navy); border-color: var(--on-navy-muted); }
.uw-btn--ghost:hover { background: var(--navy-900); }
.uw-btn--wa { background: var(--whatsapp); color: var(--on-navy); }
.uw-btn--wa:hover { background: var(--navy-900); }
.uw-btn--sm { min-height: 44px; padding: 0 var(--space-4); font-size: 14px; }
.uw-btn--block { width: 100%; }
.uw-fab { position: relative; display: inline-flex; align-items: center; gap: var(--space-2); min-height: 56px; padding: 0 var(--space-5) 0 var(--space-4); border-radius: var(--radius-full); background: var(--whatsapp); color: var(--on-navy); font: 700 15px/1 var(--font-sans); box-shadow: var(--shadow-lg); text-decoration: none; }

/* Badge */
.uw-badge { display: inline-flex; align-items: center; gap: var(--space-1); min-height: 24px; padding: 0 10px; border-radius: var(--radius-sm); font: 600 12px/16px var(--font-sans); letter-spacing: .02em; white-space: nowrap; }
.uw-badge--open { background: var(--lagoon-100); color: var(--navy-700); }
.uw-badge--private { background: var(--gold-100); color: var(--gold-700); }
.uw-badge--ok { background: var(--success-soft); color: var(--success); }
.uw-badge--low { background: var(--warning-soft); color: var(--warning); }
.uw-badge--full { background: var(--danger-soft); color: var(--danger); }
.uw-badge--solid { background: var(--navy-900); color: var(--on-navy); }
.uw-badge--gold { background: var(--gold-300); color: var(--navy-900); }
.uw-dot { width: 6px; height: 6px; border-radius: var(--radius-full); background: currentColor; }

/* Photo + Bingkai U */
.uw-photo { position: relative; aspect-ratio: 16 / 10; background: var(--surface-ivory) url("${sceneUri}") center / cover no-repeat; }
.uw-frame-u { overflow: hidden; border-radius: var(--radius-sm) var(--radius-sm) 50% 50% / var(--radius-sm) var(--radius-sm) 34% 34%; }
.uw-photo__note { position: absolute; right: var(--space-2); bottom: var(--space-2); padding: 2px var(--space-2); border-radius: var(--radius-sm); background: var(--navy-900); color: var(--on-navy); font: 600 11px/16px var(--font-sans); opacity: .9; }

/* Price */
.uw-price { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 6px; }
.uw-price__from { font: 400 14px/22px var(--font-sans); color: var(--ink-muted); width: 100%; }
.uw-price__amount { font: 800 24px/30px var(--font-sans); color: var(--navy-700); font-variant-numeric: tabular-nums; white-space: nowrap; }
.uw-price__unit { font: 400 14px/22px var(--font-sans); color: var(--ink-muted); }
.uw-price__line { display: inline-flex; align-items: baseline; gap: 6px; white-space: nowrap; }
.uw-price__was { font: 500 14px/22px var(--font-sans); color: var(--ink-muted); text-decoration: line-through; }

/* Trip card */
.uw-card { display: flex; flex-direction: column; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-lg); overflow: hidden; transition: box-shadow .2s ease-out, transform .2s ease-out; }
.uw-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }
.uw-card__media { position: relative; }
.uw-card__badges { position: absolute; top: var(--space-3); left: var(--space-3); display: flex; gap: 6px; flex-wrap: wrap; }
.uw-card__body { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-5); flex: 1; }
.uw-card__title { margin: 0; font: 700 20px/28px var(--font-sans); color: var(--navy-700); }
.uw-meta { display: flex; flex-wrap: wrap; gap: 4px var(--space-4); margin: 0; padding: 0; list-style: none; font: 400 14px/22px var(--font-sans); color: var(--ink-muted); }
.uw-meta li { display: inline-flex; align-items: center; gap: 6px; }
.uw-meta .uw-icon { color: var(--lagoon-600); }
.uw-next { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); flex-wrap: wrap; padding: 10px var(--space-3); border-radius: var(--radius-md); background: var(--surface-ivory); font: 400 14px/20px var(--font-sans); }
.uw-next strong { color: var(--navy-700); }
.uw-card__foot { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--space-3); margin-top: auto; padding-top: var(--space-4); border-top: 1px solid var(--line); }

/* Departure dates */
.uw-dates { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
.uw-date { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); width: 100%; min-height: 60px; padding: 10px var(--space-4); border: 1.5px solid var(--line-strong); border-radius: var(--radius-md); background: var(--surface); font: inherit; color: var(--ink); text-align: left; cursor: pointer; }
.uw-date:hover { border-color: var(--navy-700); }
.uw-date:focus-visible { outline: none; box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--focus-ring); }
.uw-date__when { display: block; font: 700 16px/22px var(--font-sans); color: var(--navy-700); }
.uw-date__sub { display: block; font: 400 14px/20px var(--font-sans); color: var(--ink-muted); }
.uw-date__price { font: 700 15px/20px var(--font-sans); color: var(--navy-700); font-variant-numeric: tabular-nums; white-space: nowrap; }
.uw-date[aria-pressed="true"] { border-color: var(--navy-700); box-shadow: inset 0 0 0 1.5px var(--navy-700); background: var(--lagoon-100); }
.uw-date:disabled { cursor: not-allowed; background: var(--surface-ivory); border-style: dashed; }
.uw-date:disabled .uw-date__when { color: var(--ink-muted); }

/* Itinerary */
.uw-itin { margin: 0; padding: 0; list-style: none; }
.uw-itin__day { position: relative; display: grid; grid-template-columns: 44px minmax(0, 1fr); gap: var(--space-4); padding-bottom: var(--space-6); }
.uw-itin__day::before { content: ""; position: absolute; left: 21px; top: 48px; bottom: 4px; width: 2px; background: var(--line); }
.uw-itin__day:last-child { padding-bottom: 0; }
.uw-itin__day:last-child::before { display: none; }
.uw-itin__num { display: grid; place-items: center; width: 44px; height: 44px; border-radius: var(--radius-full); background: var(--navy-700); color: var(--gold-300); font: 700 17px/1 var(--font-display); }
.uw-itin__label { margin: 0; font: 600 13px/16px var(--font-display); letter-spacing: .18em; color: var(--gold-700); text-transform: uppercase; }
.uw-itin__title { margin: 2px 0 6px; font: 700 20px/28px var(--font-sans); color: var(--navy-700); }
.uw-itin__text { margin: 0; font: 400 16px/26px var(--font-sans); color: var(--ink); }
.uw-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: var(--space-3); }
.uw-chip { display: inline-flex; align-items: center; gap: 4px; min-height: 28px; padding: 0 10px; border: 1px solid var(--line); border-radius: var(--radius-full); background: var(--surface-ivory); font: 500 13px/18px var(--font-sans); color: var(--ink); }

/* Booking panel */
.uw-book { display: grid; gap: var(--space-4); padding: var(--space-6); background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); }
.uw-field { display: grid; gap: 6px; }
.uw-label { font: 600 14px/20px var(--font-sans); color: var(--ink); }
.uw-input { width: 100%; min-height: 48px; padding: 0 14px; border: 1.5px solid var(--line-strong); border-radius: var(--radius-md); background: var(--surface); font: 400 16px/24px var(--font-sans); color: var(--ink); box-sizing: border-box; }
.uw-input:focus-visible { outline: none; border-color: var(--navy-700); box-shadow: 0 0 0 3px var(--lagoon-100); }
.uw-stepper { display: grid; grid-template-columns: 48px 1fr 48px; align-items: center; min-height: 48px; border: 1.5px solid var(--line-strong); border-radius: var(--radius-md); }
.uw-stepper button { height: 46px; border: 0; background: none; font: 600 22px/1 var(--font-sans); color: var(--navy-700); cursor: pointer; border-radius: var(--radius-md); }
.uw-stepper button:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: -4px; }
.uw-stepper output { text-align: center; font: 600 16px/24px var(--font-sans); }
.uw-total { display: flex; justify-content: space-between; align-items: baseline; padding-top: var(--space-3); border-top: 1px dashed var(--line-strong); font: 400 15px/22px var(--font-sans); }
.uw-total strong { font: 800 20px/28px var(--font-sans); color: var(--navy-700); font-variant-numeric: tabular-nums; }
.uw-assure { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; font: 400 14px/20px var(--font-sans); color: var(--ink-muted); }
.uw-assure li { display: flex; gap: 8px; align-items: flex-start; }
.uw-assure .uw-icon { color: var(--success); margin-top: 2px; }
.uw-mbar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-3) var(--space-4); background: var(--surface); border-top: 1px solid var(--line); box-shadow: 0 -8px 24px rgba(6, 31, 61, 0.12); }

/* Header */
.uw-header { display: flex; align-items: center; justify-content: space-between; gap: var(--space-6); min-height: 72px; padding: 0 var(--space-6); background: var(--surface); border-bottom: 1px solid var(--line); }
.uw-header__logo { display: block; height: 44px; }
.uw-header__logo img { display: block; height: 100%; width: auto; }
.uw-nav { display: flex; gap: var(--space-6); margin: 0; padding: 0; list-style: none; }
.uw-nav a { display: inline-block; padding: 10px 0; border-bottom: 2px solid transparent; font: 600 15px/20px var(--font-sans); color: var(--ink); text-decoration: none; }
.uw-nav a:hover { color: var(--navy-700); }
.uw-nav a[aria-current="page"] { color: var(--navy-700); border-bottom-color: var(--gold-500); }
.uw-iconbtn { display: grid; place-items: center; width: 44px; height: 44px; border: 1.5px solid var(--line-strong); border-radius: var(--radius-md); background: var(--surface); color: var(--navy-700); }

/* Section heading pattern */
.uw-eyebrow { margin: 0; font: 600 13px/16px var(--font-display); letter-spacing: .18em; text-transform: uppercase; color: var(--gold-700); }
.uw-on-navy .uw-eyebrow, .uw-on-navy-deep .uw-eyebrow { color: var(--gold-300); }
.uw-display { margin: 6px 0 0; font: 600 40px/46px var(--font-display); letter-spacing: .01em; color: var(--navy-700); text-wrap: balance; }
.uw-on-navy .uw-display, .uw-on-navy-deep .uw-display { color: var(--on-navy); }
`;

writeFileSync(join(root, 'components/bundle.css'), css);

const doc = (marker, title, body, style = '') => `${marker}
<!doctype html>
<html lang="id">
<head><meta charset="utf-8"><title>${title}</title>${style ? `<style>${style}</style>` : ''}</head>
<body>
${body}
</body>
</html>
`;

const comps = {};

comps.Button = {
  readme: `# Button

Tombol aksi Uwais dalam lima gaya: \`uw-btn--primary\`, \`uw-btn--gold\`, \`uw-btn--outline\`, \`uw-btn--wa\`, dan \`uw-btn--ghost\` (di atas navy), plus tombol WhatsApp melayang \`uw-fab\`.

- **Yang disediakan pemakai:** elemen \`<a>\` atau \`<button>\` dengan kelas \`uw-btn uw-btn--<gaya>\`, teks kata kerja di depan ("Lihat jadwal"). Ikon opsional di kiri.
- **Satu tombol utama per layar.** Latar terang: \`uw-btn--primary\`. Latar \`navy-700\`/\`navy-900\` (bungkus dengan \`uw-on-navy\`): \`uw-btn--gold\`, pendampingnya \`uw-btn--ghost\`.
- \`uw-btn--wa\` khusus membuka chat WhatsApp dengan pesan terisi (nama trip + tanggal). Jangan pakai hijaunya untuk tombol lain.
- \`uw-fab\` muncul di semua halaman, pojok kanan bawah, di atas bilah booking mobile.
- Tinggi minimum 48 px (\`uw-btn--sm\` 44 px). Fokus keyboard memakai \`focus-ring\` / \`focus-ring-on-navy\`.
`,
  html: doc('<!-- @dsCard group="Aksi" height=260 -->', 'Button — preview', `<div class="uw-stack">
<div class="uw-row uw-pad">
<a class="uw-btn uw-btn--primary" href="#">Lihat jadwal ${icon(I.arrow, 18)}</a>
<a class="uw-btn uw-btn--wa" href="#">${wa(18)} Pesan via WhatsApp</a>
<a class="uw-btn uw-btn--outline" href="#">Rancang private trip</a>
<a class="uw-btn uw-btn--outline uw-btn--sm" href="#">Detail</a>
</div>
<div class="uw-row uw-pad uw-on-navy">
<a class="uw-btn uw-btn--gold" href="#">Cek open trip terdekat</a>
<a class="uw-btn uw-btn--ghost" href="#">Tanya admin</a>
<span style="flex:1"></span>
<a class="uw-fab" href="#">${wa(22)} Chat Uwais</a>
</div>
</div>`),
};

comps.Badge = {
  readme: `# Badge

Label satu-dua kata untuk jenis trip dan status kursi; warnanya selalu bermakna dan selalu disertai kata.

- **Yang disediakan pemakai:** \`<span class="uw-badge uw-badge--<nada>">\`, teks singkat. Untuk status kursi tambahkan \`<span class="uw-dot">\` di depan.
- Jenis trip: \`uw-badge--open\` ("Open Trip"), \`uw-badge--private\` ("Private Trip").
- Status kursi: \`uw-badge--ok\` ("Tersedia"), \`uw-badge--low\` ("Sisa 3 kursi" — pakai bila sisa ≤ 4), \`uw-badge--full\` ("Penuh").
- Di atas foto: \`uw-badge--solid\` atau \`uw-badge--gold\` ("Terlaris", "Musim manta").
- Jangan lebih dari dua badge per kartu. Jangan menulis kelangkaan palsu.
`,
  html: doc('<!-- @dsCard group="Status" height=120 -->', 'Badge — preview', `<div class="uw-stack uw-pad">
<div class="uw-row">
<span class="uw-badge uw-badge--open">Open Trip</span>
<span class="uw-badge uw-badge--private">Private Trip</span>
<span class="uw-badge uw-badge--ok"><span class="uw-dot"></span>Tersedia</span>
<span class="uw-badge uw-badge--low"><span class="uw-dot"></span>Sisa 3 kursi</span>
<span class="uw-badge uw-badge--full"><span class="uw-dot"></span>Penuh</span>
<span class="uw-badge uw-badge--solid">Musim manta</span>
<span class="uw-badge uw-badge--gold">Terlaris</span>
</div>
</div>`),
};

const tripCard = (o) => `<article class="uw-card">
<div class="uw-card__media"><div class="uw-photo"><span class="uw-photo__note">Ganti dengan foto asli</span></div>
<div class="uw-card__badges"><span class="uw-badge ${o.type === 'open' ? 'uw-badge--open' : 'uw-badge--private'}">${o.type === 'open' ? 'Open Trip' : 'Private Trip'}</span>${o.tag ? `<span class="uw-badge uw-badge--gold">${o.tag}</span>` : ''}</div></div>
<div class="uw-card__body">
<h3 class="uw-card__title">${o.title}</h3>
<ul class="uw-meta"><li>${icon(I.clock)}${o.dur}</li><li>${icon(I.pin)}${o.from}</li><li>${icon(I.users)}${o.group}</li></ul>
${o.next ? `<div class="uw-next"><span>Berangkat <strong>${o.next}</strong></span>${o.seat}</div>` : `<div class="uw-next"><span>Tanggal <strong>bebas pilih</strong></span><span class="uw-badge uw-badge--ok">Min. 2 orang</span></div>`}
<div class="uw-card__foot"><div class="uw-price"><span class="uw-price__from">${o.fromLabel}</span><span class="uw-price__line"><span class="uw-price__amount">${o.price}</span><span class="uw-price__unit">/orang</span></span></div>
<a class="uw-btn uw-btn--primary uw-btn--sm" href="#">${o.cta}</a></div>
</div>
</article>`;

comps.TripCard = {
  readme: `# TripCard

Kartu ringkas untuk satu paket trip di halaman daftar Open Trip, Private Trip, dan beranda.

- **Yang disediakan pemakai:** foto asli (16:10) di \`.uw-photo\` (ganti latar ilustrasi), jenis trip, nama trip, durasi, meeting point, ukuran rombongan, keberangkatan terdekat + badge sisa kursi (open trip) atau "Tanggal bebas pilih" (private trip), harga per orang, dan satu tombol.
- Harga open trip ditulis pasti; harga private trip ditulis "Mulai" karena turun sesuai jumlah peserta.
- Satu tombol saja (\`uw-btn--primary uw-btn--sm\`); seluruh kartu boleh bisa diklik.
- Grid: 3 kolom ≥ 1024 px, 2 kolom ≥ 640 px, 1 kolom di ponsel; jarak \`space-6\`.
`,
  html: doc('<!-- @dsCard group="Trip" height=590 width=820 -->', 'TripCard — preview', `<div class="uw-pad">
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-6)">
${tripCard({ type: 'open', tag: 'Musim manta', title: 'Open Trip Wayag & Piaynemo', dur: '4H3M', from: 'Sorong', group: 'Maks. 12 orang', next: '12–15 Mar 2027', seat: '<span class="uw-badge uw-badge--low"><span class="uw-dot"></span>Sisa 3 kursi</span>', fromLabel: 'Harga', price: 'Rp 6.950.000', cta: 'Lihat trip' })}
${tripCard({ type: 'private', title: 'Private Trip Keluarga Raja Ampat', dur: '5H4M', from: 'Sorong', group: '2–15 orang', fromLabel: 'Mulai', price: 'Rp 8.400.000', cta: 'Rancang trip' })}
</div>
<p class="uw-note" style="margin-top:var(--space-3)">Harga, tanggal, dan kuota adalah data contoh.</p>
</div>`),
};

comps.DepartureDates = {
  readme: `# DepartureDates

Daftar tanggal keberangkatan open trip yang bisa dipilih, masing-masing dengan sisa kursi dan harga.

- **Yang disediakan pemakai:** tiap tanggal sebagai \`<button class="uw-date">\` berisi rentang tanggal, keterangan hari, badge status, dan harga. Tanggal terpilih \`aria-pressed="true"\`; tanggal penuh \`disabled\` dengan badge "Penuh" dan tautan "Masuk daftar tunggu" di dekatnya.
- Tampilkan langsung di halaman detail (bukan disembunyikan di kalender) karena calon peserta memilih berdasarkan tanggal dan sisa kursi.
- Urutkan dari yang terdekat. Tampilkan 4–6 tanggal, sisanya di balik "Lihat semua jadwal".
- Memilih tanggal memperbarui harga dan total di BookingPanel.
`,
  html: doc('<!-- @dsCard group="Trip" height=380 width=560 -->', 'DepartureDates — preview', `<div class="uw-pad">
<ul class="uw-dates">
<li><button class="uw-date" type="button" aria-pressed="true"><span><span class="uw-date__when">12–15 Mar 2027</span><span class="uw-date__sub">Jumat – Senin · musim manta</span></span><span class="uw-row"><span class="uw-badge uw-badge--low"><span class="uw-dot"></span>Sisa 3 kursi</span><span class="uw-date__price">Rp 6.950.000</span></span></button></li>
<li><button class="uw-date" type="button" aria-pressed="false"><span><span class="uw-date__when">9–12 Apr 2027</span><span class="uw-date__sub">Jumat – Senin</span></span><span class="uw-row"><span class="uw-badge uw-badge--ok"><span class="uw-dot"></span>Tersedia</span><span class="uw-date__price">Rp 6.950.000</span></span></button></li>
<li><button class="uw-date" type="button" aria-pressed="false"><span><span class="uw-date__when">14–17 Mei 2027</span><span class="uw-date__sub">Jumat – Senin · libur panjang</span></span><span class="uw-row"><span class="uw-badge uw-badge--ok"><span class="uw-dot"></span>Tersedia</span><span class="uw-date__price">Rp 7.250.000</span></span></button></li>
<li><button class="uw-date" type="button" disabled><span><span class="uw-date__when">26 Feb – 1 Mar 2027</span><span class="uw-date__sub">Jumat – Senin</span></span><span class="uw-row"><span class="uw-badge uw-badge--full"><span class="uw-dot"></span>Penuh</span></span></button></li>
</ul>
<p class="uw-note" style="margin-top:var(--space-3)">Data contoh.</p>
</div>
<script>
{ const btns = document.querySelectorAll('.uw-date:not(:disabled)');
  btns.forEach(b => b.addEventListener('click', () => btns.forEach(x => x.setAttribute('aria-pressed', String(x === b))))); }
</script>`),
};

comps.Itinerary = {
  readme: `# Itinerary

Garis waktu per hari untuk halaman detail trip: nomor hari dalam lingkaran navy, label tempat, judul, ringkasan, dan chip aktivitas.

- **Yang disediakan pemakai:** daftar hari (\`<ol class="uw-itin">\`), tiap hari berisi nomor, label lokasi (\`uw-itin__label\`), judul, satu paragraf ringkas, dan chip aktivitas/makan/penginapan.
- Tulis jam penting saja (jemput bandara, berangkat kapal). Tambahkan kalimat "Rute dapat berubah mengikuti cuaca dan kondisi laut" di bawah daftar.
- Di ponsel, hari ke-3 dst. boleh dilipat di balik "Lihat itinerary lengkap", tetapi hari pertama selalu terbuka.
`,
  html: doc('<!-- @dsCard group="Trip" height=540 width=640 -->', 'Itinerary — preview', `<div class="uw-pad">
<ol class="uw-itin">
<li class="uw-itin__day"><span class="uw-itin__num">1</span><div><p class="uw-itin__label">Sorong · Waisai</p><h4 class="uw-itin__title">Tiba di Sorong, menyeberang ke Waisai</h4><p class="uw-itin__text">Penjemputan di bandara, kapal cepat ke Waisai, check-in homestay di tepi laut, snorkeling sore di Friwen Wall.</p><div class="uw-chips"><span class="uw-chip">Snorkeling</span><span class="uw-chip">Makan siang & malam</span><span class="uw-chip">Homestay</span></div></div></li>
<li class="uw-itin__day"><span class="uw-itin__num">2</span><div><p class="uw-itin__label">Wayag</p><h4 class="uw-itin__title">Pendakian puncak karst Wayag</h4><p class="uw-itin__text">Berangkat pagi dengan speedboat, mendaki bukit untuk pemandangan gugusan karst ikonik, lalu snorkeling di laguna.</p><div class="uw-chips"><span class="uw-chip">Trekking ringan</span><span class="uw-chip">Makan 3x</span></div></div></li>
<li class="uw-itin__day"><span class="uw-itin__num">3</span><div><p class="uw-itin__label">Piaynemo · Arborek</p><h4 class="uw-itin__title">Piaynemo, Telaga Bintang, dan Arborek</h4><p class="uw-itin__text">Naik tangga ke puncak Piaynemo, menyapa kampung wisata Arborek, dan mencari manta di Manta Sandy.</p></div></li>
</ol>
<p class="uw-note" style="margin-top:var(--space-4)">Contoh itinerary. Rute dapat berubah mengikuti cuaca dan kondisi laut.</p>
</div>`),
};

comps.BookingPanel = {
  readme: `# BookingPanel

Panel harga dan pemesanan yang menempel (sticky) di kolom kanan halaman detail trip di desktop, dan menjadi bilah bawah \`uw-mbar\` di ponsel.

- **Yang disediakan pemakai:** harga per orang, tanggal terpilih (dari DepartureDates), jumlah peserta (stepper), total, tombol utama, dan 2–3 jaminan singkat (DP, reschedule, apa yang termasuk).
- Tombol utama di fase awal adalah **Pesan via WhatsApp** (\`uw-btn--wa\`) yang membuka chat dengan pesan terisi: nama trip, tanggal, jumlah orang. Setelah pembayaran online tersedia, tombol utama menjadi "Bayar DP" (\`uw-btn--primary\`) dan WhatsApp turun menjadi tautan.
- Total dihitung langsung; tulis "belum termasuk tiket pesawat ke Sorong" bila memang belum.
- Di ponsel: \`uw-mbar\` menempel di bawah layar berisi harga + tombol; mengetuknya membuka panel penuh sebagai bottom sheet.
`,
  html: doc('<!-- @dsCard group="Trip" height=624 width=760 -->', 'BookingPanel — preview', `<div class="uw-pad" style="display:grid;grid-template-columns:360px minmax(0,1fr);gap:var(--space-8);align-items:start">
<aside class="uw-book" aria-label="Pemesanan">
<div class="uw-price"><span class="uw-price__from">Open Trip Wayag & Piaynemo · 4H3M</span><span class="uw-price__line"><span class="uw-price__amount">Rp 6.950.000</span><span class="uw-price__unit">/orang</span></span></div>
<div class="uw-field"><label class="uw-label" for="tgl">Tanggal keberangkatan</label><select class="uw-input" id="tgl"><option>12–15 Mar 2027 · sisa 3 kursi</option><option>9–12 Apr 2027</option></select></div>
<div class="uw-field"><span class="uw-label" id="pax-l">Jumlah peserta</span><div class="uw-stepper" role="group" aria-labelledby="pax-l"><button type="button" aria-label="Kurangi" data-d="-1">−</button><output id="pax">2 orang</output><button type="button" aria-label="Tambah" data-d="1">+</button></div></div>
<div class="uw-total"><span>Total</span><strong id="total">Rp 13.900.000</strong></div>
<a class="uw-btn uw-btn--wa uw-btn--block" href="#">${wa(18)} Pesan via WhatsApp</a>
<ul class="uw-assure"><li>${icon(I.check)}Amankan kursi dengan DP 30%</li><li>${icon(I.check)}Gratis ganti jadwal hingga H-30</li><li>${icon(I.check)}Termasuk kapal, homestay, makan, pemandu, PIN Raja Ampat</li></ul>
<p class="uw-note">Data contoh. Belum termasuk tiket pesawat ke Sorong.</p>
</aside>
<div style="width:360px;border:1px solid var(--line);border-radius:var(--radius-lg);overflow:hidden">
<div style="height:120px;display:grid;place-items:center;background:var(--surface-ivory)"><span class="uw-note">Tampilan ponsel — bilah bawah</span></div>
<div class="uw-mbar"><div class="uw-price"><span class="uw-price__amount" style="font-size:18px;line-height:24px">Rp 6.950.000</span><span class="uw-price__unit">/orang</span></div><a class="uw-btn uw-btn--wa uw-btn--sm" href="#">${wa(16)} Pesan</a></div>
</div>
</div>
<script>
{ const price = 6950000; let n = 2;
  const out = document.getElementById('pax'), tot = document.getElementById('total');
  const fmt = v => 'Rp ' + v.toLocaleString('id-ID');
  document.querySelectorAll('.uw-stepper button').forEach(b => b.addEventListener('click', () => {
    n = Math.min(12, Math.max(1, n + Number(b.dataset.d)));
    out.textContent = n + ' orang'; tot.textContent = fmt(price * n);
  })); }
</script>`),
};

comps.SiteHeader = {
  readme: `# SiteHeader

Header website: logo horizontal di kiri, navigasi utama di tengah, tombol WhatsApp di kanan; di ponsel menjadi monogram + tombol menu.

- **Yang disediakan pemakai:** \`uwais-logo-horizontal.svg\` (desktop) dan \`uwais-monogram.svg\` (ponsel), tautan navigasi, dan tautan WhatsApp.
- Menu utama: Open Trip · Private Trip · Destinasi · Galeri · Tentang Kami · FAQ. Halaman aktif memakai \`aria-current="page"\` (garis bawah \`gold-500\`).
- Header menempel di atas saat scroll dengan \`shadow-sm\`. Di atas hero foto boleh transparan memakai \`uwais-logo-horizontal-reverse.svg\` dan teks \`on-navy\`.
- Tinggi 72 px desktop, 64 px ponsel.
`,
  html: doc('<!-- @dsCard group="Navigasi" height=250 width=1040 -->', 'SiteHeader — preview', `<div class="uw-stack" style="gap:var(--space-6);padding:var(--space-4);background:var(--surface-ivory)">
<header class="uw-header" style="border-radius:var(--radius-md)">
<a class="uw-header__logo" href="#" aria-label="Uwais Raja Ampat Trip — beranda"><img src="${B('Logo/uwais-logo-horizontal.svg')}" alt="Uwais Raja Ampat Trip"></a>
<nav aria-label="Utama"><ul class="uw-nav"><li><a href="#" aria-current="page">Open Trip</a></li><li><a href="#">Private Trip</a></li><li><a href="#">Destinasi</a></li><li><a href="#">Galeri</a></li><li><a href="#">Tentang Kami</a></li><li><a href="#">FAQ</a></li></ul></nav>
<a class="uw-btn uw-btn--wa uw-btn--sm" href="#">${wa(16)} Chat admin</a>
</header>
<header class="uw-header" style="width:375px;min-height:64px;padding:0 var(--space-4);border-radius:var(--radius-md)">
<a class="uw-header__logo" style="height:40px" href="#" aria-label="Uwais Raja Ampat Trip — beranda"><img src="${B('Logo/uwais-monogram.svg')}" alt="Uwais"></a>
<span class="uw-row" style="gap:var(--space-2)"><a class="uw-btn uw-btn--wa uw-btn--sm" href="#">${wa(16)} Chat</a><button class="uw-iconbtn" type="button" aria-label="Buka menu">${icon(I.menu, 22)}</button></span>
</header>
</div>`),
};

comps.InstagramPost = {
  readme: `# InstagramPost

Dua templat post Instagram 1080 × 1080 (ditampilkan diperkecil): post jadwal open trip berlatar \`navy-700\`, dan post edukasi berlatar \`surface-ivory\`.

- **Yang disediakan pemakai:** foto asli dalam Bingkai U (\`uw-frame-u\`), judul Cinzel maksimal 5 kata, 2–4 baris info, harga, dan monogram di pojok.
- Selang-seling di feed: foto asli penuh → post navy → foto asli → post ivory.
- Teks minimal setara 28 px pada kanvas 1080 px agar terbaca di ponsel. Caption ikut aturan Nada (maksimal satu emoji).
`,
  html: doc('<!-- @dsCard group="Aplikasi brand" height=440 width=800 -->', 'InstagramPost — preview', `<div class="uw-pad uw-row" style="gap:var(--space-6);align-items:flex-start">
<div class="ig ig--navy">
<p class="uw-eyebrow">Open Trip · 4H3M</p>
<h3 class="ig__title">Wayag &amp; Piaynemo</h3>
<div class="ig__media uw-photo uw-frame-u"></div>
<ul class="ig__list"><li>12–15 Mar 2027 <span>sisa 3 kursi</span></li><li>9–12 Apr 2027 <span>tersedia</span></li></ul>
<div class="ig__foot"><span class="ig__price">Rp 6.950.000<small>/orang</small></span><img src="${B('Logo/uwais-monogram-navy.svg')}" alt="" width="44" height="44"></div>
</div>
<div class="ig ig--ivory">
<p class="uw-eyebrow">Tips Raja Ampat</p>
<h3 class="ig__title">Kapan musim manta?</h3>
<div class="ig__months" aria-label="Peluang bertemu manta per bulan">
${['J','F','M','A','M','J','J','A','S','O','N','D'].map((m, i) => { const v = [3,3,3,3,2,1,1,1,1,2,2,3][i]; return `<span><i style="height:${v * 22}px" class="v${v}"></i>${m}</span>`; }).join('')}
</div>
<p class="ig__body">Peluang terbaik Desember–April, saat laut tenang dan manta sering muncul di stasiun pembersihan.</p>
<div class="ig__foot"><span class="ig__small">Raja Ampat, bersama Uwais.</span><img src="${B('Logo/uwais-monogram.svg')}" alt="" width="44" height="44"></div>
</div>
</div>`, `
.ig { box-sizing: border-box; width: 360px; height: 360px; padding: 22px; display: flex; flex-direction: column; gap: 8px; position: relative; overflow: hidden; }
.ig--navy { background: var(--navy-700); color: var(--on-navy); }
.ig--navy .uw-eyebrow { color: var(--gold-300); }
.ig--ivory { background: var(--surface-ivory); color: var(--ink); }
.ig__title { margin: 0; font: 700 28px/32px var(--font-display); }
.ig--ivory .ig__title { color: var(--navy-700); }
.ig__media { position: absolute; right: 22px; top: 92px; width: 150px; height: 170px; aspect-ratio: auto; box-sizing: border-box; border: 3px solid var(--gold-300); }
.ig__list { list-style: none; margin: 6px 0 0; padding: 0; width: 160px; display: grid; gap: 6px; font: 600 13px/18px var(--font-sans); }
.ig__list li { border-bottom: 1px solid var(--lagoon-600); padding-bottom: 6px; }
.ig__list span { display: block; font-weight: 400; color: var(--on-navy-muted); }
.ig__foot { margin-top: auto; display: flex; align-items: flex-end; justify-content: space-between; }
.ig__price { font: 800 22px/26px var(--font-sans); color: var(--gold-300); }
.ig__price small { font: 400 12px/16px var(--font-sans); color: var(--on-navy-muted); margin-left: 4px; }
.ig__months { display: flex; align-items: flex-end; gap: 6px; height: 100px; margin-top: 8px; }
.ig__months span { display: flex; flex-direction: column; align-items: center; gap: 4px; font: 600 11px/14px var(--font-sans); color: var(--ink-muted); }
.ig__months i { display: block; width: 18px; border-radius: 4px 4px 0 0; background: var(--lagoon-100); }
.ig__months i.v2 { background: var(--lagoon-600); }
.ig__months i.v3 { background: var(--navy-700); }
.ig__body { margin: 4px 0 0; font: 400 14px/21px var(--font-sans); }
.ig__small { font: 600 12px/16px var(--font-display); letter-spacing: .1em; color: var(--gold-700); }
`),
};

comps.BusinessCard = {
  readme: `# BusinessCard

Kartu nama 90 × 55 mm (ditampilkan diperbesar): depan \`surface-ivory\` dengan logo horizontal dan gelombang; belakang \`navy-700\` dengan monogram dan kontak.

- **Yang disediakan pemakai:** nama, jabatan, nomor WhatsApp, email, dan alamat website. Isi yang tampak di sini hanyalah tempat isian.
- Cetak dengan file vektor (logo horizontal dan monogram sudah vektor). Kertas doff 300 gsm; opsional hot-print emas untuk monogram.
- Jangan menambah foto atau lebih dari satu nomor telepon.
`,
  html: doc('<!-- @dsCard group="Aplikasi brand" height=300 width=800 -->', 'BusinessCard — preview', `<div class="uw-pad uw-row" style="gap:var(--space-6)">
<div class="bc bc--front"><img class="bc__logo" src="${B('Logo/uwais-logo-horizontal.svg')}" alt="Uwais Raja Ampat Trip"><img class="bc__wave" src="${B('Grafis/wave-divider.svg')}" alt=""></div>
<div class="bc bc--back">
<img src="${B('Logo/uwais-monogram-navy.svg')}" alt="" width="64" height="64" class="bc__mono">
<div><p class="bc__name">Nama Lengkap</p><p class="bc__role">Jabatan</p></div>
<ul class="bc__list"><li>${wa(14)} +62 8xx-xxxx-xxxx</li><li>${icon(I.mail, 14)} email@domain</li><li>${icon(I.globe, 14)} alamat website</li></ul>
</div>
</div>`, `
.bc { box-sizing: border-box; width: 340px; height: 208px; border-radius: 10px; position: relative; overflow: hidden; box-shadow: var(--shadow-md); }
.bc--front { background: var(--surface-ivory); display: grid; place-items: center; }
.bc__logo { height: 62px; margin-top: -24px; }
.bc__wave { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 38px; }
.bc--back { background: var(--navy-700); color: var(--on-navy); padding: 22px; display: grid; grid-template-columns: 64px 1fr; grid-template-rows: auto 1fr; column-gap: 16px; }
.bc__mono { border-radius: 14px; }
.bc__name { margin: 4px 0 0; font: 700 18px/24px var(--font-sans); }
.bc__role { margin: 0; font: 600 12px/16px var(--font-display); letter-spacing: .16em; text-transform: uppercase; color: var(--gold-300); }
.bc__list { grid-column: 1 / -1; align-self: end; list-style: none; margin: 0; padding: 12px 0 0; border-top: 1px solid var(--gold-500); display: grid; gap: 4px; font: 400 13px/18px var(--font-sans); color: var(--on-navy-muted); }
.bc__list li { display: flex; align-items: center; gap: 8px; }
.bc__list .uw-icon { color: var(--gold-300); }
`),
};

for (const [name, c] of Object.entries(comps)) {
  mkdirSync(join(root, 'components', name), { recursive: true });
  writeFileSync(join(root, 'components', name, 'README.md'), c.readme);
  writeFileSync(join(root, 'components', name, 'preview.html'), c.html);
}
console.log('komponen:', Object.keys(comps).join(', '));
