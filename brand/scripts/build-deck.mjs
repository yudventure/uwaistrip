// Presentasi brand identity Uwais Raja Ampat Trip (slide 16:9, 1280 × 720).
//
//   node brand/scripts/build-deck.mjs                 → tulis brand/presentasi/index.html
//   node brand/scripts/build-deck.mjs <folder-paket>  → juga PDF + PNG mockup ke folder paket
//
// Sampul memakai logo utama ASLI (uwais-logo-original.png) tanpa diubah.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const BRAND = path.resolve(here, '..');
const DECK_DIR = path.join(BRAND, 'presentasi');
const KIT = process.argv[2] ? path.resolve(process.argv[2]) : null;
const tokens = JSON.parse(fs.readFileSync(path.join(BRAND, 'tokens.json'), 'utf8'));
const hex = Object.fromEntries(tokens.color.tokens.map(t => [t.name, (typeof t.value === 'string' ? t.value : Object.values(t.value)[0]).toUpperCase()]));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const cmyk = h => { const [R, G, B] = rgb(h).map(v => v / 255); const K = 1 - Math.max(R, G, B); if (K >= 1) return [0, 0, 0, 100]; const c = v => Math.round(((1 - v - K) / (1 - K)) * 100); return [c(R), c(G), c(B), Math.round(K * 100)]; };

// ---------- aset ----------
const A = {
  logo: '../assets/Logo/uwais-logo-original.png',
  mark: '../assets/Logo/uwais-logo-mark.png',
  hz: '../assets/Logo/uwais-logo-horizontal.svg',
  hzr: '../assets/Logo/uwais-logo-horizontal-reverse.svg',
  wm: '../assets/Logo/uwais-wordmark.svg',
  wmr: '../assets/Logo/uwais-wordmark-reverse.svg',
  mono: '../assets/Logo/uwais-monogram.svg',
  monoNavy: '../assets/Logo/uwais-monogram-navy.svg',
  monoIvory: '../assets/Logo/uwais-monogram-ivory.svg',
  wave: '../assets/Grafis/wave-divider.svg',
  orn: '../assets/Grafis/ornament-divider.svg',
  scene: '../assets/Grafis/uwais-scene.svg',
};

const ic = (body, size = 18, extra = '') => `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${body}</svg>`;
const I = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  ig: '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>',
  menu: '<path d="M4 12h16M4 6h16M4 18h16"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  more: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
  grid: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  anchor: '<path d="M12 22V8M5 12H2a10 10 0 0 0 20 0h-3"/><circle cx="12" cy="5" r="3"/>',
};
const WA = (size = 18) => `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>`;

// Potongan detail dari logo asli (tanpa mengubah gambarnya): x, y, w, h dalam piksel logo 1080.
const crop = (x, y, w, h, bw, bh) => {
  const s = bw / w;
  return `<span class="crop" style="width:${bw}px;height:${bh}px;background-image:url(${A.logo});background-size:${1080 * s}px ${1080 * s}px;background-position:${-x * s}px ${-y * s}px"></span>`;
};

// ---------- kerangka slide ----------
const SECTIONS = [
  ['01', 'Esensi brand', 'Siapa Uwais, apa yang dijanjikan, dan bagaimana ia terdengar.'],
  ['02', 'Logo', 'Logo utama, keluarga logo, ruang kosong, latar, dan larangan.'],
  ['03', 'Warna', 'Biru laut dalam dan emas cendrawasih, dalam takaran 60–30–10.'],
  ['04', 'Tipografi', 'Cinzel untuk judul, Plus Jakarta Sans untuk semua teks lain.'],
  ['05', 'Grafis, foto & nada', 'Bingkai U, gelombang ganda, arah foto, dan cara Uwais berbicara.'],
  ['06', 'Penerapan', 'Kartu nama, media sosial, WhatsApp, website, seragam, merchandise.'],
];
const chrome = (sec, right = 'Pedoman Identitas Brand') => `
<div class="top"><span>${sec}</span><span>${right}</span></div>
<div class="foot"><span class="brandline"><img src="${A.mono}" alt="" width="20" height="20">Uwais Raja Ampat Trip</span><span class="pg">{{PG}}</span></div>`;
const mockChrome = sec => `
<div class="top"><span>${sec}</span><span></span></div>
<div class="foot"><span></span><span class="mock-foot">Nama, kontak, harga, dan kode di mockup adalah contoh<span class="pg">{{PG}}</span></span></div>`;
const slide = (cls, body, attrs = '') => `<section class="slide ${cls}" ${attrs}>${body}</section>`;
const sectionLabel = n => { const s = SECTIONS[n - 1]; return `${s[0]} · ${s[1]}`; };

const divider = n => {
  const [num, title, desc] = SECTIONS[n - 1];
  return slide('deep divider', `
<div class="top"><span>Bagian ${num}</span><span>Pedoman Identitas Brand</span></div>
<p class="div-num">${num}</p>
<h2 class="div-title">${title}</h2>
<p class="div-desc">${desc}</p>
<img class="div-mono" src="${A.monoNavy}" alt="">
<img class="div-wave" src="${A.wave}" alt="">
<div class="foot"><span class="brandline"><img src="${A.monoIvory}" alt="" width="20" height="20">Uwais Raja Ampat Trip</span><span class="pg">{{PG}}</span></div>`);
};

const mockTitle = (title, text, style = '') => `<div class="mt" style="${style}"><p class="eyebrow">Penerapan</p><h3 class="mt-title">${title}</h3><p class="small">${text}</p></div>`;
const note = (t = 'Nama, kontak, harga, tanggal, dan kode di mockup adalah contoh.') => `<p class="mock-note">${t}</p>`;

// ---------- slide ----------
const S = [];

// 1. Sampul — logo asli, judul & slogan.
S.push(slide('cover', `
<div class="cv-logo"><img src="${A.logo}" alt="Logo Uwais Raja Ampat Trip"></div>
<div class="cv-text">
  <p class="eyebrow">Brand Identity Guidelines</p>
  <h1 class="cv-title">Raja Ampat<br>Seutuhnya.</h1>
  <img class="orn" src="${A.orn}" alt="">
  <p class="cv-sub">Dari puncak karst hingga dasar laut, bersama Uwais.</p>
  <p class="cv-meta">Pedoman Identitas Brand Uwais Raja Ampat Trip<br>Versi 1.0 · Desember 2026</p>
</div>
<img class="cv-wave" src="${A.wave}" alt="">`));

// 2. Daftar isi — nomor halaman diisi setelah semua slide tersusun.
S.push(slide('ivory toc', `${chrome('Daftar isi')}
<div class="body toc-grid">
  <div>
    <p class="eyebrow">Isi pedoman</p>
    <h2 class="t">Daftar isi</h2>
    <p class="lead" style="margin-top:20px">Pedoman ini menjaga Uwais tampil sama di mana pun — dari kartu nama dan caption Instagram sampai website dan seragam kru.</p>
  </div>
  <ol class="toc-list">
    ${SECTIONS.map(([n, t, d]) => `<li><span class="toc-n">${n}</span><span><strong>${t}</strong><span class="small">${d}</span></span><span class="toc-p">{{SEC${n}}}</span></li>`).join('')}
  </ol>
</div>`));

// ----- 01 Esensi -----
S.push(divider(1));

S.push(slide('', `${chrome(sectionLabel(1))}
<div class="body about">
  <div>
    <p class="eyebrow">Tentang Uwais</p>
    <h2 class="t">Satu operator lokal, dua cara menikmati Raja Ampat.</h2>
    <div class="about-block">
      <p class="label">Janji brand</p>
      <p class="quote">Raja Ampat yang tertata, hangat, dan aman — entah kamu datang sendiri lewat open trip, atau membawa keluarga dengan private trip.</p>
    </div>
    <div class="about-block">
      <p class="label">Positioning</p>
      <p class="p">Untuk pelancong Indonesia dan mancanegara yang ingin melihat Raja Ampat tanpa repot mengatur sendiri, Uwais adalah operator lokal yang mengurus semuanya dengan harga yang jelas sejak awal dan jadwal yang pasti berangkat.</p>
    </div>
  </div>
  <div class="about-cards">
    <div class="acard">
      <span class="uw-badge uw-badge--open">Open Trip</span>
      <h3 class="acard-t">Berangkat bareng</h3>
      <p class="p">Bergabung dengan rombongan di jadwal tetap. Biaya berbagi, teman perjalanan baru.</p>
      <ul class="ticks"><li>${ic(I.check, 16)}Jadwal tetap, pasti berangkat</li><li>${ic(I.check, 16)}Harga per orang, jelas di awal</li><li>${ic(I.check, 16)}Cocok untuk solo traveler</li></ul>
    </div>
    <div class="acard">
      <span class="uw-badge uw-badge--private">Private Trip</span>
      <h3 class="acard-t">Atur sendiri</h3>
      <p class="p">Satu kapal untuk rombonganmu sendiri. Tanggal, rute, dan tempo bebas diatur.</p>
      <ul class="ticks"><li>${ic(I.check, 16)}Tanggal & rute bebas</li><li>${ic(I.check, 16)}Harga turun makin ramai</li><li>${ic(I.check, 16)}Keluarga, pasangan, kantor</li></ul>
    </div>
  </div>
</div>`));

S.push(slide('', `${chrome(sectionLabel(1))}
<div class="body story">
  <div class="story-logo"><img src="${A.logo}" alt="Logo utama Uwais Raja Ampat Trip"></div>
  <div>
    <p class="eyebrow">Cerita logo</p>
    <h2 class="t-sm">Semua yang dijanjikan Uwais sudah ada di logonya.</h2>
    <ul class="story-list">
      <li>${crop(140, 160, 810, 540, 120, 80)}<span><strong>Huruf U sebagai bingkai</strong>Uwais "memegang" perjalananmu: rapi, terencana, bertanggung jawab.</span></li>
      <li>${crop(360, 270, 330, 220, 120, 80)}<span><strong>Pulau karst & laguna</strong>Keindahan di atas air — Wayag, Piaynemo, Telaga Bintang.</span></li>
      <li>${crop(250, 470, 450, 300, 120, 80)}<span><strong>Manta, ikan & terumbu</strong>Petualangan di bawah air sebagai inti, bukan tempelan.</span></li>
      <li>${crop(640, 260, 330, 220, 120, 80)}<span><strong>Cendrawasih</strong>Alam dan budaya Papua yang dihormati; pemandu lokal.</span></li>
      <li>${crop(220, 765, 330, 220, 120, 80)}<span><strong>Biru, emas & huruf klasik</strong>Elegan tapi tetap ramah — dasar palet warna dan huruf Cinzel.</span></li>
    </ul>
  </div>
</div>`));

const persona = [
  ['Hangat dan ramah', 'Sok akrab atau lebay'],
  ['Terpercaya dan jelas', 'Kaku dan birokratis'],
  ['Elegan', 'Mewah yang mengintimidasi'],
  ['Berjiwa petualang', 'Nekat atau mengabaikan keselamatan'],
  ['Lokal, paham medan', 'Mengeksotiskan Papua'],
];
S.push(slide('ivory', `${chrome(sectionLabel(1))}
<div class="body persona">
  <div>
    <p class="eyebrow">Kepribadian</p>
    <h2 class="t">Kalau Uwais seorang pemandu…</h2>
    <p class="lead" style="margin-top:20px">…ia menjemputmu tepat waktu, menjelaskan rute dengan sabar, tertawa bersama rombongan, dan tahu kapan harus berkata "ombak terlalu tinggi, kita putar arah".</p>
  </div>
  <div class="ptable">
    <div class="prow phead"><span>Uwais adalah…</span><span>…tapi bukan</span></div>
    ${persona.map(([a, b]) => `<div class="prow"><span class="pyes">${ic(I.check, 18)}${a}</span><span class="pno">${ic(I.x, 18)}${b}</span></div>`).join('')}
  </div>
</div>`));

S.push(slide('', `${chrome(sectionLabel(1))}
<div class="body slogan">
  <div>
    <p class="eyebrow">Slogan</p>
    <h2 class="slogan-main">Raja Ampat<br>Seutuhnya.</h2>
    <img class="orn" src="${A.orn}" alt="" style="margin:24px 0">
    <p class="slogan-sub">Dari puncak karst hingga dasar laut, bersama Uwais.</p>
    <p class="small" style="margin-top:12px">Versi Inggris: <em>All of Raja Ampat.</em></p>
  </div>
  <div class="slogan-side">
    <p class="label">Kenapa slogan ini</p>
    <p class="p">Logo Uwais terbagi dua: di atas air ada karst dan laguna, di bawahnya manta dan terumbu. Slogan ini menjanjikan keduanya — Raja Ampat yang utuh, bukan sepotong. Pendek, mudah diingat, dan bisa berdiri di samping logo tanpa mengubahnya.</p>
    <table class="lines">
      <tr><th>Kampanye Open Trip</th><td>Satu kapal, banyak cerita.</td></tr>
      <tr><th>Kampanye Private Trip</th><td>Raja Ampat, dengan caramu.</td></tr>
      <tr><th>Penutup chat & caption</th><td>Raja Ampat, bersama Uwais.</td></tr>
    </table>
  </div>
</div>`));

// ----- 02 Logo -----
S.push(divider(2));

S.push(slide('', `${chrome(sectionLabel(2))}
<div class="body primary">
  <div class="primary-logo"><img src="${A.logo}" alt="Logo utama Uwais Raja Ampat Trip"></div>
  <div>
    <p class="eyebrow">Logo utama</p>
    <h2 class="t">Wajah Uwais, dipakai apa adanya.</h2>
    <p class="lead" style="margin-top:16px">Logo utama tidak digambar ulang, tidak diwarnai ulang, dan tidak disusun ulang. Logo inilah yang tampil di sampul presentasi dan beranda website.</p>
    <dl class="spec">
      <div><dt>Berkas</dt><dd>uwais-logo-utama-asli-1080.png (asli)<br>uwais-logo-utama-905.png (tanpa margin)</dd></div>
      <div><dt>Latar</dt><dd>Putih. Di latar lain, letakkan di panel putih.</dd></div>
      <div><dt>Ukuran minimum</dt><dd>120 px di layar · 30 mm di cetakan</dd></div>
      <div><dt>Untuk cetak besar</dt><dd>Berkas asli berupa gambar 1080 px. Untuk spanduk, kaos, dan stiker kapal, minta desainer menjiplaknya ke vektor (AI/SVG/PDF) tanpa mengubah bentuk.</dd></div>
    </dl>
  </div>
</div>`));

S.push(slide('ivory', `${chrome(sectionLabel(2))}
<div class="body family">
  <div class="fam-head">
    <div><p class="eyebrow">Keluarga logo</p><h2 class="t">Satu logo utama, empat turunan.</h2></div>
    <p class="lead" style="max-width:420px">Turunan dipakai saat ruang terlalu kecil untuk ilustrasi. Semuanya diambil dari huruf dan gelombang logo utama.</p>
  </div>
  <div class="fam-grid">
    <div class="fam"><div class="fam-img" style="background:#fff"><img src="${A.mark}" alt="" style="height:168px"></div><p class="label">Logo mark</p><p class="small">Ilustrasi U tanpa tulisan. Hero, sampul brosur, merchandise besar.</p></div>
    <div class="fam"><div class="fam-img"><img src="${A.hz}" alt="" style="width:220px"></div><p class="label">Logo horizontal</p><p class="small">Header website, invoice, e-voucher, tanda tangan email.</p></div>
    <div class="fam"><div class="fam-img"><img src="${A.wm}" alt="" style="width:210px"></div><p class="label">Wordmark</p><p class="small">Saat ilustrasi tak muat: footer, kaos bagian belakang, watermark video.</p></div>
    <div class="fam"><div class="fam-img fam-monos"><img src="${A.mono}" alt="" style="width:72px"><img src="${A.monoNavy}" alt="" style="width:72px"><img src="${A.monoIvory}" alt="" style="width:72px;filter:drop-shadow(0 1px 2px rgba(6,31,61,.18))"></div><p class="label">Monogram</p><p class="small">Favicon, foto profil WhatsApp & Instagram, stiker, pin, watermark foto.</p></div>
  </div>
</div>`));

S.push(slide('', `${chrome(sectionLabel(2))}
<div class="body clear">
  <div>
    <p class="eyebrow">Ruang kosong</p>
    <h2 class="t-sm">Beri logo ruang bernapas.</h2>
    <div class="cs-wrap">
      <div class="cs-outer"><span class="cs-x cs-xt">x</span><span class="cs-x cs-xl">x</span><span class="cs-x cs-xr">x</span><span class="cs-x cs-xb">x</span>
        <div class="cs-inner"><img src="${A.hz}" alt="" style="width:400px;display:block"></div>
      </div>
    </div>
    <p class="p" style="margin-top:20px"><strong>Logo horizontal:</strong> x = ¼ tinggi monogram, di keempat sisi.<br><strong>Logo utama:</strong> x = ⅛ lebar logo. Jangan ada teks, foto, atau tepi kertas di dalam area ini.</p>
  </div>
  <div class="mins">
    <p class="eyebrow">Ukuran minimum</p>
    <h2 class="t-sm">Di bawah ini, detail hilang.</h2>
    <div class="min-row"><img src="${A.logo}" alt="" style="width:120px;height:120px"><div><p class="label">Logo utama</p><p class="small">120 px · 30 mm</p></div></div>
    <div class="min-row"><img src="${A.hz}" alt="" style="width:120px"><div><p class="label">Logo horizontal</p><p class="small">120 px lebar · 28 mm</p></div></div>
    <div class="min-row"><span class="min-monos"><img src="${A.mono}" alt="" style="width:16px"><img src="${A.mono}" alt="" style="width:32px"></span><div><p class="label">Monogram</p><p class="small">16 px · 8 mm (favicon 32 px)</p></div></div>
  </div>
</div>`));

S.push(slide('', `${chrome(sectionLabel(2))}
<div class="body bgs">
  <div class="fam-head"><div><p class="eyebrow">Latar</p><h2 class="t">Logo di berbagai latar.</h2></div></div>
  <div class="bg-grid">
    <div><div class="bg-tile" style="background:#fff;border:1px solid var(--line)"><img src="${A.logo}" alt="" style="width:210px"></div><p class="okline">${ic(I.check, 16)}Putih: logo utama apa adanya.</p></div>
    <div><div class="bg-tile" style="background:var(--surface-ivory)"><span class="panel-w"><img src="${A.logo}" alt="" style="width:170px"></span></div><p class="okline">${ic(I.check, 16)}Gading & warna lain: beri panel putih.</p></div>
    <div><div class="bg-tile" style="background:var(--navy-700)"><img src="${A.hzr}" alt="" style="width:220px"></div><p class="okline">${ic(I.check, 16)}Biru Uwais: versi reverse.</p></div>
    <div><div class="bg-tile bg-photo"><span class="bg-ov"></span><img src="${A.hzr}" alt="" style="width:220px;position:relative"></div><p class="okline">${ic(I.check, 16)}Foto: overlay Laut Dalam 40–60%.</p></div>
  </div>
</div>`));

const donts = [
  ['transform:scaleX(1.45)', 'Meregangkan atau memampatkan'],
  ['filter:hue-rotate(150deg) saturate(1.6)', 'Mengganti warna'],
  ['transform:rotate(-12deg)', 'Memiringkan atau memutar'],
  ['filter:drop-shadow(5px 7px 4px rgba(0,0,0,.55)) drop-shadow(0 0 10px rgba(212,188,145,.9))', 'Menambah bayangan, glow, outline'],
  ['', 'Menaruh langsung di atas foto ramai', 'photo'],
  ['', 'Mengganti huruf atau menyusun ulang', 'font'],
];
S.push(slide('', `${chrome(sectionLabel(2))}
<div class="body donts">
  <div class="fam-head"><div><p class="eyebrow">Larangan</p><h2 class="t">Yang tidak boleh dilakukan.</h2></div><p class="lead" style="max-width:420px">Berlaku untuk semua versi logo. Contoh di bawah sengaja salah.</p></div>
  <div class="dont-grid">
    ${donts.map(([st, cap, kind]) => `<div><div class="dont-tile${kind === 'photo' ? ' bg-photo' : ''}">
      ${kind === 'font' ? `<span class="fake"><img src="${A.mono}" alt="" style="width:64px"><span>Uwais Trip<small>raja ampat</small></span></span>` : `<img src="${A.hz}" alt="" style="width:230px;${st}">`}
      <span class="dont-x">${ic(I.x, 16)}</span></div><p class="noline">${cap}</p></div>`).join('')}
  </div>
</div>`));

// ----- 03 Warna -----
S.push(divider(3));

const mainSw = [
  ['navy-700', 'Biru Uwais', 5, 'on'], ['navy-900', 'Laut Dalam', 3.2, 'on'], ['lagoon-600', 'Biru Laguna', 3, 'on'],
  ['gold-500', 'Emas Cendrawasih', 3, 'dark'], ['gold-300', 'Emas Pasir', 2.6, 'dark'], ['surface-ivory', 'Gading', 2.6, 'navy'],
];
const swText = (n) => { const h = hex[n]; return `${h}<br>RGB ${rgb(h).join(' ')}<br>CMYK ${cmyk(h).join(' ')}`; };
S.push(slide('', `${chrome(sectionLabel(3))}
<div class="body pal">
  <div class="fam-head"><div><p class="eyebrow">Palet utama</p><h2 class="t">Biru laut dalam, emas cendrawasih.</h2></div><p class="lead" style="max-width:430px">Diambil langsung dari logo. Biru untuk kepercayaan, emas untuk kehangatan dan kemewahan yang tidak berlebihan.</p></div>
  <div class="sw-row">
    ${mainSw.map(([n, name, f, tone]) => `<div class="sw sw-${tone}" style="flex:${f};background:var(--${n})"><span class="sw-name">${name}</span><span class="sw-tok">${n}</span><span class="sw-val">${swText(n)}</span></div>`).join('')}
  </div>
</div>`, 'data-png="02-Warna/palet-utama.png"'));

const supSw = ['lagoon-100', 'gold-100', 'gold-700', 'surface-sand', 'ink', 'ink-muted'];
const supName = { 'lagoon-100': 'Laguna Muda', 'gold-100': 'Emas Muda', 'gold-700': 'Emas Tua', 'surface-sand': 'Pasir', ink: 'Tinta', 'ink-muted': 'Tinta Pudar' };
const darkSw = new Set(['gold-700', 'ink', 'ink-muted']);
S.push(slide('', `${chrome(sectionLabel(3))}
<div class="body pal2">
  <div class="fam-head"><div><p class="eyebrow">Proporsi & warna pendukung</p><h2 class="t">60 · 30 · 10</h2></div><p class="lead" style="max-width:470px">Terang mendominasi, biru memberi tegas, emas hanya perhiasan — bukan latar utama.</p></div>
  <div class="ratio"><span style="flex:60;background:var(--surface-ivory);color:var(--navy-700)"><b>60%</b> Terang — Putih, Gading, Pasir</span><span style="flex:30;background:var(--navy-700);color:var(--on-navy)"><b>30%</b> Biru</span><span style="flex:10;background:var(--gold-500);color:var(--navy-900)"><b>10%</b></span></div>
  <div class="sup-row">${supSw.map(n => `<div class="sup"><span class="sup-chip" style="background:var(--${n})${n.endsWith('100') || n === 'surface-sand' ? ';box-shadow:inset 0 0 0 1px var(--line)' : ''}"></span><span class="label">${supName[n]}</span><span class="cap">${n} · ${hex[n]}</span></div>`).join('')}</div>
  <div class="pairs">
    <div class="pair" style="background:var(--navy-700);color:var(--on-navy)"><b>Aa</b><span>Putih di Biru Uwais<br><strong>12,7 : 1</strong></span></div>
    <div class="pair" style="background:var(--navy-900);color:var(--gold-300)"><b>Aa</b><span>Emas Pasir di Laut Dalam<br><strong>9,0 : 1</strong></span></div>
    <div class="pair" style="background:#fff;color:var(--gold-700);box-shadow:inset 0 0 0 1px var(--line)"><b>Aa</b><span>Emas Tua di Putih<br><strong>6,3 : 1</strong></span></div>
    <div class="pair pair-bad" style="background:#fff;color:var(--gold-500);box-shadow:inset 0 0 0 1px var(--line)"><b>Aa</b><span>Emas Cendrawasih untuk teks kecil<br><strong>3,3 : 1 — hindari</strong></span></div>
  </div>
</div>`, 'data-png="02-Warna/proporsi-dan-pendukung.png"'));

// ----- 04 Tipografi -----
S.push(divider(4));

S.push(slide('', `${chrome(sectionLabel(4))}
<div class="body typo">
  <div class="tcard">
    <p class="eyebrow">Judul · display</p>
    <div class="tc-head"><span class="aa" style="font-family:var(--font-display);font-weight:600">Aa</span><div><h3 class="tc-name" style="font-family:var(--font-display)">Cinzel</h3><p class="small">Huruf bergaya prasasti Romawi — paling dekat dengan tulisan UWAIS di logo.</p></div></div>
    <p class="glyphs" style="font-family:var(--font-display)">ABCDEFGHIJKLM<br>NOPQRSTUVWXYZ<br>0123456789</p>
    <div class="weights" style="font-family:var(--font-display)"><span style="font-weight:400">Regular</span><span style="font-weight:600">SemiBold</span><span style="font-weight:700">Bold</span><span style="font-weight:900">Black</span></div>
    <p class="small">Judul pendek (maks. 8 kata) dan label eyebrow. Tidak untuk paragraf, tidak di bawah 20 px.</p>
  </div>
  <div class="tcard">
    <p class="eyebrow">Teks · antarmuka</p>
    <div class="tc-head"><span class="aa" style="font-weight:700">Aa</span><div><h3 class="tc-name">Plus Jakarta Sans</h3><p class="small">Sans-serif modern karya studio tipografi Jakarta; sangat terbaca di layar ponsel.</p></div></div>
    <p class="glyphs">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 · Rp 6.950.000</p>
    <div class="weights"><span style="font-weight:300">Light</span><span style="font-weight:400">Regular</span><span style="font-weight:600">SemiBold</span><span style="font-weight:800">ExtraBold</span></div>
    <p class="small">Semua teks lain: subjudul, paragraf, tombol, harga, formulir, caption.</p>
  </div>
  <p class="cap typo-note">Keduanya berlisensi SIL Open Font License — bebas dipakai untuk keperluan komersial. Berkas TTF ada di folder 03-Tipografi.</p>
</div>`, 'data-png="03-Tipografi/spesimen-huruf.png"'));

const scale = [
  ['display-xl', 'Cinzel 600', '56 / 60'], ['display-lg', 'Cinzel 600', '40 / 46'], ['display-md', 'Cinzel 600', '28 / 34'], ['eyebrow', 'Cinzel 600, spasi .18em', '13 / 16'],
  ['heading-lg', 'Jakarta 700', '24 / 32'], ['heading-md', 'Jakarta 700', '20 / 28'], ['body-lg', 'Jakarta 400', '18 / 28'], ['body', 'Jakarta 400', '16 / 26'],
  ['label', 'Jakarta 600', '14 / 20'], ['price', 'Jakarta 800, angka tabular', '24 / 30'],
];
S.push(slide('', `${chrome(sectionLabel(4))}
<div class="body hier">
  <div class="hier-demo">
    <p class="uw-eyebrow">Open Trip · 4 hari 3 malam</p>
    <h3 class="uw-display" style="font-size:44px;line-height:50px">Wayag & Piaynemo</h3>
    <img class="orn" src="${A.orn}" alt="" style="margin:16px 0 18px">
    <p style="font:400 18px/28px var(--font-sans);margin:0;color:var(--ink)">Tiga malam di kapal dan homestay, dua puncak karst paling terkenal, dan snorkeling di perairan manta.</p>
    <div class="hier-foot"><div class="uw-price"><span class="uw-price__from">Harga</span><span class="uw-price__line"><span class="uw-price__amount">Rp 6.950.000</span><span class="uw-price__unit">/orang</span></span></div><span class="uw-btn uw-btn--primary">Lihat jadwal</span></div>
    <p class="cap" style="margin-top:14px">Pola judul khas Uwais: eyebrow emas → judul Cinzel → ornamen → paragraf. Data contoh.</p>
  </div>
  <div>
    <p class="eyebrow">Hierarki</p>
    <h2 class="t-sm" style="margin-bottom:16px">Skala huruf</h2>
    <table class="scale">${scale.map(([n, f, s]) => `<tr><th>${n}</th><td>${f}</td><td class="num">${s}</td></tr>`).join('')}</table>
    <p class="cap" style="margin-top:10px">Ukuran / tinggi baris dalam piksel. Paragraf minimal 16 px, lebar baris 60–75 karakter.</p>
  </div>
</div>`, 'data-png="03-Tipografi/hierarki-huruf.png"'));

// ----- 05 Grafis, foto & nada -----
S.push(divider(5));

S.push(slide('ivory', `${chrome(sectionLabel(5))}
<div class="body gfx">
  <div class="fam-head"><div><p class="eyebrow">Elemen grafis</p><h2 class="t">Bentuk yang diambil dari logo.</h2></div></div>
  <div class="gfx-grid">
    <div class="gcard"><div class="uw-photo uw-frame-u" style="width:160px;aspect-ratio:auto;height:190px;flex:none"></div><div><p class="label">Bingkai U</p><p class="small">Foto hero dan foto fitur bersudut atas kecil dan bawah sangat bulat, meniru lengkung huruf U. Satu sampai dua gambar per halaman.</p></div></div>
    <div class="gcard"><div class="g-wave"><img src="${A.wave}" alt=""></div><div><p class="label">Gelombang ganda</p><p class="small">Pita emas di atas bidang biru, dari dua gelombang di logo. Pemisah section terang dan biru, maksimal dua kali per halaman.</p></div></div>
    <div class="gcard"><div class="g-orn"><img src="${A.orn}" alt="" style="width:170px"><span>Raja Ampat Seutuhnya</span><img src="${A.orn}" alt="" style="width:170px"></div><div><p class="label">Ornamen garis</p><p class="small">Garis emas dengan belah ketupat, dari ornamen di samping tulisan RAJA AMPAT TRIP. Di bawah judul atau mengapit slogan.</p></div></div>
    <div class="gcard"><div class="uw-photo" style="width:160px;height:190px;aspect-ratio:auto;flex:none;border-radius:var(--radius-md)"><img src="${A.monoIvory}" alt="" style="position:absolute;right:10px;bottom:10px;width:30px;opacity:.85;border-radius:6px"></div><div><p class="label">Watermark monogram</p><p class="small">Monogram di pojok kanan bawah foto, selebar ±6% foto, opasitas 70%. Untuk foto yang diunggah ke media sosial.</p></div></div>
  </div>
</div>`));

const underwater = `<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" width="100%" height="100%"><rect width="360" height="200" fill="${hex['lagoon-600']}"/><path d="M0 0h360v26c-60 10-120-8-180 2S60 34 0 24Z" fill="${hex['lagoon-100']}" opacity=".35"/><path d="M0 128c70-14 140 10 210-2s110-8 150 0v74H0Z" fill="${hex['navy-700']}"/><path d="M110 92c26-26 48-32 70-32s44 6 70 32c-22-6-38-2-48 10l-14 4-8 40-8-40-14-4c-10-12-26-16-48-10Z" fill="${hex['navy-900']}"/>${[[40, 150], [62, 140], [84, 156], [52, 168], [96, 142], [74, 172], [292, 60], [312, 70], [276, 74], [300, 86]].map(([x, y]) => `<g fill="${hex['gold-300']}"><ellipse cx="${x}" cy="${y}" rx="8" ry="3.4"/><path d="M${x - 7} ${y}l-6-4v8Z"/></g>`).join('')}<g stroke="${hex['gold-500']}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M24 200v-34m0 10-12-12m12 4 12-14"/><path d="M330 200v-26m0 8 10-10m-10 2-9-8"/></g></svg>`;
const people = `<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" width="100%" height="100%"><rect width="360" height="200" fill="${hex['surface-sand']}"/><circle cx="292" cy="46" r="20" fill="${hex['gold-300']}"/><rect y="132" width="360" height="68" fill="${hex['lagoon-600']}"/><path d="M60 136h240l-22 30H86Z" fill="${hex['navy-700']}"/><path d="M60 136h240" stroke="${hex['gold-500']}" stroke-width="4"/>${[[120, hex['navy-900']], [158, hex['gold-500']], [196, hex['lagoon-600']], [234, hex['navy-700']]].map(([x, c], i) => `<circle cx="${x}" cy="${96 - (i % 2) * 6}" r="11" fill="${hex['gold-700']}"/><rect x="${x - 14}" y="${108 - (i % 2) * 6}" width="28" height="${30 + (i % 2) * 6}" rx="10" fill="${c}"/>`).join('')}<path d="M0 176c60-8 120 8 180 0s120-8 180 0" stroke="${hex['gold-300']}" stroke-width="3" fill="none" opacity=".8"/></svg>`;
S.push(slide('', `${chrome(sectionLabel(5))}
<div class="body photo">
  <div class="fam-head"><div><p class="eyebrow">Fotografi</p><h2 class="t">Foto asli, warna jujur.</h2></div><p class="lead" style="max-width:440px">Pakai foto dari trip Uwais sendiri. Tiga jenis foto, seimbang di setiap kanal.</p></div>
  <div class="ph-grid">
    <div><div class="ph"><img src="${A.scene}" alt=""><span class="uw-photo__note">Ganti dengan foto asli</span></div><p class="label">Lanskap</p><p class="small">Wayag, Piaynemo, Telaga Bintang, Pasir Timbul — dari puncak dan dari kapal.</p></div>
    <div><div class="ph">${underwater}<span class="uw-photo__note">Ganti dengan foto asli</span></div><p class="label">Bawah laut</p><p class="small">Manta, kawanan ikan, terumbu — inti pengalaman Raja Ampat.</p></div>
    <div><div class="ph">${people}<span class="uw-photo__note">Ganti dengan foto asli</span></div><p class="label">Manusia</p><p class="small">Rombongan open trip yang tertawa bersama, keluarga di private trip, pemandu lokal.</p></div>
  </div>
  <div class="ph-rules">
    <span class="okline">${ic(I.check, 16)}Warna alami, sedikit hangat</span>
    <span class="okline">${ic(I.check, 16)}Teks di atas foto: overlay Laut Dalam 40–60%</span>
    <span class="noline">${ic(I.x, 16)}Foto stok destinasi lain</span>
    <span class="noline">${ic(I.x, 16)}Filter berat, saturasi berlebihan</span>
  </div>
</div>`));

const tone = [
  ['Sisa 3 kursi untuk 12–15 Mar. Amankan dengan DP 30%.', 'BURUAN!!! KURSI HAMPIR HABIS'],
  ['Harga sudah termasuk kapal, homestay, makan 3x sehari, dan pemandu lokal.', 'Harga all-in super murah!'],
  ['Laut sedang berombak? Kami geser rute ke sisi yang lebih tenang.', 'Cuaca apa pun tetap jalan!'],
];
S.push(slide('', `${chrome(sectionLabel(5))}
<div class="body tone">
  <div>
    <p class="eyebrow">Nada bicara</p>
    <h2 class="t">Hangat, jelas, jujur.</h2>
    <p class="lead" style="margin:16px 0 24px">Bahasa Indonesia yang santai tapi rapi. Harga selalu lengkap, alam tidak pernah dijanjikan.</p>
    <table class="lines sapa">
      <tr><th>Website & media sosial</th><td>kamu</td></tr>
      <tr><th>Proposal & dokumen resmi</th><td>Anda</td></tr>
      <tr><th>Chat WhatsApp</th><td>Kak</td></tr>
    </table>
  </div>
  <div class="tone-pairs">
    ${tone.map(([a, b]) => `<div class="tp"><p class="tp-yes">${ic(I.check, 18)}<span>${a}</span></p><p class="tp-no">${ic(I.x, 18)}<span>${b}</span></p></div>`).join('')}
    <p class="small">Tulis "peluang besar bertemu manta (Des–Apr)", bukan "dijamin lihat manta". Tanpa emoji di website; maksimal satu di caption dan chat.</p>
  </div>
</div>`));

// ----- 06 Penerapan (mockup) -----
S.push(divider(6));

// Kartu nama
S.push(slide('sand mock', `${mockChrome(sectionLabel(6))}
<div class="bc bc-back"><img src="${A.logo}" alt=""></div>
<div class="bc bc-front">
  <img src="${A.hzr}" alt="" class="bcf-logo">
  <div class="bcf-name"><p>Nama Lengkap</p><span>Jabatan</span></div>
  <ul class="bcf-list"><li>${WA(14)}+62 812-0000-0000</li><li>${ic(I.mail, 14)}halo@uwaistrip.com</li><li>${ic(I.ig, 14)}@uwaistrip</li><li>${ic(I.pin, 14)}Raja Ampat, Papua Barat Daya</li></ul>
  <img src="${A.wave}" alt="" class="bcf-wave">
</div>
${mockTitle('Kartu nama', '90 × 55 mm. Sisi depan memakai logo utama asli di atas putih; sisi belakang biru Laut Dalam dengan data kontak.', 'left:64px;bottom:64px;width:300px')}`, 'data-png="05-Mockup/01-kartu-nama.png"'));

// Instagram
const igTile = (inner, style = '') => `<span class="igt" style="${style}">${inner}</span>`;
S.push(slide('ivory mock', `${mockChrome(sectionLabel(6))}
<div class="phone" style="left:110px;top:70px">
  <div class="screen ig">
    <div class="ig-bar"><b>uwaistrip</b><span>${ic(I.menu, 18)}</span></div>
    <div class="ig-prof"><span class="ig-av"><img src="${A.monoNavy}" alt=""></span><div><b>Uwais Raja Ampat Trip</b><span class="cap">Agen perjalanan</span></div></div>
    <p class="ig-bio">Open trip & private trip Raja Ampat.<br>Raja Ampat Seutuhnya.<br><span style="color:var(--lagoon-600)">uwaistrip.com</span></p>
    <div class="ig-btns"><span class="ig-b ig-b--p">Ikuti</span><span class="ig-b">Pesan</span><span class="ig-b">${WA(13)}</span></div>
    <div class="ig-hl">${['Open Trip', 'Private', 'Ulasan', 'Info'].map((t, i) => `<span><i style="background:var(--${['navy-700', 'gold-300', 'surface-ivory', 'lagoon-600'][i]})"><img src="${i === 1 || i === 2 ? A.mono : A.monoIvory}" alt=""></i>${t}</span>`).join('')}</div>
    <div class="ig-tabs">${ic(I.grid, 16)}</div>
    <div class="ig-grid">
      ${igTile(`<span class="igt-e" style="color:var(--gold-300)">Open Trip</span><span class="igt-t">Maret 2027</span>`, 'background:var(--navy-900)')}
      ${igTile('', `background:url(${A.scene}) center/cover`)}
      ${igTile(`<span class="igt-q">Raja Ampat Seutuhnya.</span>`, 'background:var(--surface-ivory)')}
      ${igTile(`<img src="${A.monoIvory}" alt="" style="width:40px">`, 'background:var(--navy-700)')}
      ${igTile(`<img src="${A.logo}" alt="" style="width:100%">`, 'background:#fff')}
      ${igTile(`<span class="igt-e" style="color:var(--gold-700)">Private Trip</span><span class="igt-t" style="color:var(--navy-700)">Atur sendiri</span>`, 'background:var(--gold-100)')}
      ${igTile('', `background:url(${A.scene}) 70% center/240%`)}
      ${igTile(`<span class="igt-e" style="color:var(--gold-300)">Tips</span><span class="igt-t">Musim manta</span>`, 'background:var(--lagoon-600)')}
      ${igTile('', `background:url(${A.scene}) 20% 80%/300%`)}
    </div>
  </div>
</div>
<div class="post">
  <div class="post-photo uw-photo uw-frame-u"></div>
  <p class="eyebrow" style="color:var(--gold-300)">Open Trip · 4H3M</p>
  <h3 class="post-t">Wayag &<br>Piaynemo</h3>
  <img src="${A.orn}" alt="" style="width:120px;margin:10px 0 14px">
  <ul class="post-dates"><li><span>12–15 Mar 2027</span><span class="uw-badge uw-badge--low">Sisa 3 kursi</span></li><li><span>9–12 Apr 2027</span><span class="uw-badge uw-badge--ok">Tersedia</span></li><li><span>14–17 Mei 2027</span><span class="uw-badge uw-badge--ok">Tersedia</span></li></ul>
  <p class="post-price">Mulai <b>Rp 6.950.000</b>/orang</p>
  <div class="post-foot"><span>Raja Ampat Seutuhnya.</span><img src="${A.monoNavy}" alt=""></div>
</div>
<div class="igstory">
  <div class="uw-photo uw-frame-u story-ph"></div>
  <span class="uw-badge uw-badge--low" style="align-self:flex-start">Sisa 3 kursi</span>
  <h4 class="story-t">Open Trip Maret</h4>
  <p class="small" style="margin:0">12–15 Mar 2027 · 4H3M</p>
  <span class="story-cta">${WA(15)}Chat WhatsApp</span>
  <img src="${A.hz}" alt="" style="width:120px;align-self:center;margin-top:auto">
</div>
${mockTitle('Instagram', 'Foto profil monogram, template feed 1:1 untuk jadwal, dan story 9:16 untuk kursi tersisa.', 'left:486px;bottom:52px;width:340px')}`, 'data-png="05-Mockup/02-instagram.png"'));

// WhatsApp Business
S.push(slide('mock', `${mockChrome(sectionLabel(6))}
<div class="mock-bg-lagoon"></div>
<div class="phone" style="left:170px;top:66px">
  <div class="screen wa-prof">
    <div class="wa-top">${ic(I.back, 20)}<span></span>${ic(I.more, 20)}</div>
    <span class="wa-av"><img src="${A.monoNavy}" alt=""></span>
    <b class="wa-name">Uwais Raja Ampat Trip</b>
    <span class="cap" style="text-align:center">Akun bisnis</span>
    <div class="wa-acts"><span>${ic(I.chat, 18)}Pesan</span><span>${ic(I.phone, 18)}Telepon</span><span>${ic(I.share, 18)}Bagikan</span></div>
    <div class="wa-sec"><p class="cap">Agen perjalanan</p><p class="wa-desc">Open trip & private trip Raja Ampat. Raja Ampat Seutuhnya.</p><p class="cap">${ic(I.clock, 12)} Buka setiap hari · ${ic(I.globe, 12)} uwaistrip.com</p></div>
    <div class="wa-sec"><p class="wa-h">Katalog</p><div class="wa-cat">
      <span><i class="uw-photo"></i>Open Trip Wayag</span><span><i class="uw-photo" style="background-position:70% center"></i>Private Trip</span><span><i style="background:var(--navy-700);display:grid;place-items:center"><img src="${A.monoIvory}" alt="" style="width:34px"></i>Info & FAQ</span></div></div>
  </div>
</div>
<div class="phone" style="left:520px;top:96px">
  <div class="screen wa-chat">
    <div class="wa-head">${ic(I.back, 18)}<span class="wa-hav"><img src="${A.monoNavy}" alt=""></span><span><b>Uwais Raja Ampat Trip</b><small>Akun bisnis</small></span></div>
    <div class="wa-body">
      <p class="bub in">Halo, open trip bulan Maret masih ada kursi?<i>09.12</i></p>
      <p class="bub out">Halo Kak, terima kasih sudah menghubungi Uwais. Untuk 12–15 Mar 2027 masih ada 3 kursi. Ini detailnya:<i>09.14</i></p>
      <div class="bub out card"><span class="uw-photo"></span><b>Open Trip Wayag & Piaynemo</b><span>4H3M · kapal, homestay, makan, pemandu</span><strong>Rp 6.950.000/orang</strong><i>09.14</i></div>
      <p class="bub out">Mau Kakak amankan kursinya dengan DP 30%? Raja Ampat, bersama Uwais.<i>09.15</i></p>
    </div>
    <div class="wa-input"><span>Ketik pesan</span><b>${ic(I.send, 16)}</b></div>
  </div>
</div>
${mockTitle('WhatsApp Business', 'Pintu utama pemesanan. Foto profil monogram, deskripsi dengan slogan, katalog trip, dan sapaan "Kak" yang hangat.', 'left:900px;top:250px;width:310px')}`, 'data-png="05-Mockup/03-whatsapp.png"'));

// Website
const siteDesktop = `<div class="site" style="width:1280px">
  <header class="uw-header"><span class="uw-header__logo"><img src="${A.hz}" alt=""></span><ul class="uw-nav"><li><a aria-current="page">Beranda</a></li><li><a>Open Trip</a></li><li><a>Private Trip</a></li><li><a>Panduan</a></li><li><a>Tentang Kami</a></li><li><a>FAQ</a></li></ul><span class="uw-btn uw-btn--wa uw-btn--sm">${WA(16)}Chat WhatsApp</span></header>
  <section class="s-hero">
    <img src="${A.logo}" alt="" class="s-logo">
    <div>
      <p class="uw-eyebrow">Open Trip · Private Trip</p>
      <h1 class="s-h1">Raja Ampat<br>Seutuhnya</h1>
      <img src="${A.orn}" alt="" style="width:200px;margin:18px 0">
      <p class="s-lead">Dari puncak karst hingga dasar laut — berangkat bareng di open trip, atau atur sendiri lewat private trip bersama pemandu lokal Uwais.</p>
      <div class="uw-row" style="margin-top:28px"><span class="uw-btn uw-btn--primary">Lihat jadwal open trip</span><span class="uw-btn uw-btn--outline">Rancang private trip</span></div>
      <ul class="s-trust"><li>${ic(I.users, 18)}Pemandu lokal</li><li>${ic(I.tag, 18)}Harga jelas di awal</li><li>${ic(I.shield, 18)}Pasti berangkat</li></ul>
    </div>
  </section>
  <img src="${A.wave}" alt="" style="display:block;width:100%;height:72px">
  <section class="s-sched uw-on-navy"><p class="uw-eyebrow">Jadwal terdekat</p><h2 class="uw-display" style="font-size:36px">Open trip bulan ini</h2>
  <div class="s-cards">${[0, 1, 2].map(i => `<div class="s-card"><div class="uw-photo" style="background-position:${[30, 60, 85][i]}% center"></div><div style="padding:16px"><span class="uw-badge uw-badge--open">Open Trip</span></div></div>`).join('')}</div></section>
</div>`;
const siteMobile = `<div class="site site-m" style="width:390px">
  <header class="m-head"><img src="${A.hz}" alt="" style="height:34px"><span class="uw-iconbtn">${ic(I.menu, 20)}</span></header>
  <div class="m-hero"><img src="${A.logo}" alt="" class="m-logo"><p class="uw-eyebrow">Open Trip · Private Trip</p><h1 class="m-h1">Raja Ampat Seutuhnya</h1><p class="m-lead">Dari puncak karst hingga dasar laut — open trip atau private trip bersama pemandu lokal Uwais.</p>
  <span class="uw-btn uw-btn--primary uw-btn--block">Lihat jadwal open trip</span><span class="uw-btn uw-btn--outline uw-btn--block" style="margin-top:10px">Rancang private trip</span></div>
  <span class="uw-fab m-fab">${WA(20)}Chat</span>
</div>`;
S.push(slide('deep mock', `${mockChrome(sectionLabel(6))}
${mockTitle('Website', 'Beranda menampilkan logo utama asli, slogan, dan dua jalur: open trip atau private trip.', 'left:64px;top:84px;width:640px')}
<div class="laptop"><div class="lap-screen"><div class="lap-view">${siteDesktop}</div></div><div class="lap-base"></div></div>
<div class="phone phone-sm" style="left:960px;top:176px"><div class="screen"><div class="m-view">${siteMobile}</div></div></div>`, 'data-png="05-Mockup/04-website.png"'));

// Seragam
const shirt = (fill, stroke, extra) => `<svg viewBox="0 0 360 400" width="340" height="378"><path d="M108 28 148 14c12 16 52 16 64 0l40 14 88 46-26 76-38-16v250c-56 10-136 10-192 0V134l-38 16-26-76Z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>${extra}</svg>`;
const polo = shirt(hex['navy-700'], hex['navy-900'], `
  <path d="M148 14 180 50 160 66 130 30Z M212 14 180 50 200 66 230 30Z" fill="${hex['navy-900']}"/>
  <rect x="173" y="50" width="14" height="74" rx="3" fill="${hex['navy-900']}"/><circle cx="180" cy="72" r="3" fill="${hex['surface-ivory']}"/><circle cx="180" cy="96" r="3" fill="${hex['surface-ivory']}"/>
  <path d="M30 80 56 146M330 80 304 146" stroke="${hex['gold-300']}" stroke-width="5"/>
  <path d="M84 200c20 40 10 120 0 184M276 210c-16 50-6 120 0 174" stroke="${hex['navy-900']}" stroke-width="2" opacity=".35" fill="none"/>
  <image href="${A.hzr}" x="198" y="112" width="70" height="21"/>`);
const tee = shirt('#FFFFFF', '#D9D2C3', `
  <path d="M148 14c12 22 52 22 64 0" stroke="#D9D2C3" stroke-width="7" fill="none"/>
  <path d="M84 220c18 40 8 110 0 164M276 230c-14 50-6 110 0 154" stroke="#E7E1D5" stroke-width="2" fill="none"/>
  <image href="${A.logo}" x="105" y="70" width="150" height="150"/>`);
S.push(slide('ivory mock', `${mockChrome(sectionLabel(6))}
<div class="shirt" style="left:110px;top:110px">${polo}<p class="cap shirt-cap">Polo kru · bordir logo horizontal</p></div>
<div class="shirt" style="left:460px;top:110px">${tee}<p class="cap shirt-cap">Kaos tamu · sablon logo utama</p></div>
<svg class="lanyard" viewBox="0 0 260 300" width="260" height="300" style="left:880px;top:-10px"><defs><path id="ly1" d="M40 0 L118 262"/><path id="ly2" d="M220 0 L142 262"/></defs>
  <path d="M28 0h24l76 262h-20Z M208 0h24l-76 262h-20Z" fill="${hex['gold-300']}"/>
  <text font-family="Cinzel" font-size="8.5" font-weight="700" letter-spacing="2" fill="${hex['navy-700']}"><textPath href="#ly1">UWAIS · RAJA AMPAT TRIP · UWAIS · RAJA AMPAT TRIP · UWAIS</textPath></text>
  <text font-family="Cinzel" font-size="8.5" font-weight="700" letter-spacing="2" fill="${hex['navy-700']}"><textPath href="#ly2">UWAIS · RAJA AMPAT TRIP · UWAIS · RAJA AMPAT TRIP · UWAIS</textPath></text>
  <rect x="112" y="254" width="36" height="34" rx="6" fill="#9AA3AE"/><rect x="120" y="270" width="20" height="30" rx="4" fill="#C5CBD2"/></svg>
<div class="idcard">
  <div class="id-top"><span class="id-slot"></span><img src="${A.hzr}" alt=""></div>
  <span class="id-photo">${ic(I.user, 44)}</span>
  <p class="id-name">Nama Pemandu</p>
  <p class="eyebrow" style="font-size:11px;text-align:center">Pemandu Lokal</p>
  <p class="cap" style="text-align:center;margin-top:6px">ID UW-001 · Bahasa ID / EN</p>
  <img src="${A.wave}" alt="" class="id-wave">
</div>
${mockTitle('Seragam & kartu identitas', 'Polo biru untuk kru, kaos putih untuk tamu (perlu logo vektor untuk sablon), kartu identitas pemandu dengan tali emas.', 'left:64px;bottom:52px;width:540px')}`, 'data-png="05-Mockup/05-seragam-id.png"'));

// Merchandise
const cap = `<svg viewBox="0 0 280 190" width="280" height="190"><path d="M40 140c0-70 44-118 104-118s100 46 100 112Z" fill="${hex['navy-700']}"/><path d="M144 22c-18 30-24 70-22 116M144 22c26 30 40 70 44 114" stroke="${hex['navy-900']}" stroke-width="2" fill="none" opacity=".6"/><circle cx="144" cy="24" r="6" fill="${hex['navy-900']}"/><path d="M34 138c40-12 160-14 214-2 18 4 30 14 24 24-8 12-44 8-90 4-56-4-120-2-150-8-10-2-12-14 2-18Z" fill="${hex['navy-900']}"/><path d="M40 140c40-10 150-12 204-4" stroke="${hex['gold-300']}" stroke-width="3" fill="none"/><image href="${A.monoNavy}" x="74" y="62" width="62" height="62"/></svg>`;
S.push(slide('sand mock', `${mockChrome(sectionLabel(6))}
<div class="tote"><svg class="tote-h" viewBox="0 0 300 120" width="300" height="120"><path d="M70 120V70c0-60 70-60 70 0v50M160 120V70c0-60 70-60 70 0v50" stroke="#CDBF9F" stroke-width="12" fill="none"/></svg><div class="tote-bag"><img src="${A.logo}" alt=""></div></div>
<div class="capw">${cap}</div>
<div class="tumbler"><span class="tb-lid"></span><span class="tb-body"><img src="${A.wmr}" alt=""></span></div>
<div class="stickers">
  <span class="st st-round"><img src="${A.monoNavy}" alt=""></span>
  <span class="st st-logo"><img src="${A.logo}" alt=""></span>
  <span class="st st-oval"><b>Raja Ampat Seutuhnya.</b><img src="${A.orn}" alt=""></span>
  <span class="st st-rect"><img src="${A.hz}" alt=""></span>
</div>
${mockTitle('Merchandise', 'Tas kanvas dengan logo utama, topi bordir monogram, tumbler dengan wordmark, dan stiker untuk tamu.', 'left:64px;bottom:52px;width:460px')}`, 'data-png="05-Mockup/06-merchandise.png"'));

// E-voucher & roll-up banner
const qr = (() => { let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280; let cells = ''; const n = 21; const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (finder(x, y)) continue; if (rnd() > 0.52) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`; } const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="${hex['surface-ivory']}"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`; return `<svg viewBox="-1 -1 23 23" width="118" height="118"><rect x="-1" y="-1" width="23" height="23" fill="${hex['surface-ivory']}"/><g fill="${hex['navy-900']}">${cells}${f(0, 0)}${f(n - 7, 0)}${f(0, n - 7)}</g></svg>`; })();
S.push(slide('ivory mock', `${mockChrome(sectionLabel(6))}
<div class="ticket">
  <div class="tk-main">
    <div class="tk-row"><img src="${A.hz}" alt="" style="width:170px"><div style="text-align:right"><p class="eyebrow">E-voucher</p><p class="cap">Kode booking <b style="color:var(--navy-700)">UW-2703-12A</b></p></div></div>
    <h3 class="tk-title">Open Trip Wayag & Piaynemo</h3>
    <dl class="tk-grid"><div><dt>Tanggal</dt><dd>12–15 Mar 2027</dd></div><div><dt>Durasi</dt><dd>4 hari 3 malam</dd></div><div><dt>Peserta</dt><dd>2 orang</dd></div><div><dt>Atas nama</dt><dd>Nama Tamu</dd></div><div><dt>Titik kumpul</dt><dd>Sorong</dd></div><div><dt>Pembayaran</dt><dd><span class="uw-badge uw-badge--ok">Lunas</span></dd></div></dl>
    <p class="tk-foot"><img src="${A.orn}" alt="" style="width:90px">Raja Ampat, bersama Uwais.</p>
  </div>
  <div class="tk-stub">${qr}<p>Tunjukkan saat check-in</p><span class="cap" style="color:var(--on-navy-muted)">QR contoh</span></div>
  <span class="tk-notch tk-n1"></span><span class="tk-notch tk-n2"></span>
</div>
<div class="rollup">
  <div class="ru-face">
    <img src="${A.logo}" alt="" class="ru-logo">
    <p class="eyebrow" style="text-align:center;font-size:10px">Open Trip · Private Trip</p>
    <h3 class="ru-t">Raja Ampat<br>Seutuhnya.</h3>
    <img src="${A.orn}" alt="" style="width:120px;align-self:center;margin:8px 0">
    <p class="ru-sub">Dari puncak karst hingga dasar laut, bersama Uwais.</p>
    <div class="uw-photo uw-frame-u ru-ph"></div>
    <div class="ru-cta">${WA(16)}<span>+62 812-0000-0000<small>uwaistrip.com</small></span></div>
  </div>
  <div class="ru-stand"></div>
</div>
${mockTitle('E-voucher & roll-up banner', 'E-voucher dikirim lewat WhatsApp setelah pelunasan. Roll-up banner 85 × 200 cm untuk pameran dan dermaga — logo utama di bidang putih.', 'left:80px;bottom:60px;width:560px')}`, 'data-png="05-Mockup/07-e-voucher-banner.png"'));

// Isi paket
const kit = [
  ['00-Presentasi', 'Pedoman ini dalam PDF.'],
  ['01-Logo', 'Logo utama asli (PNG 1080 px), logo mark, logo horizontal, wordmark, monogram — SVG dan PNG transparan, favicon, foto profil.'],
  ['02-Warna', 'Palet dalam TXT (HEX, RGB, CMYK), swatch Adobe (.ase), tokens.css dan tokens.json untuk website.'],
  ['03-Tipografi', 'Cinzel dan Plus Jakarta Sans (TTF) beserta lisensi OFL.'],
  ['04-Grafis', 'Gelombang ganda, ornamen garis, ilustrasi pengganti foto — SVG dan PNG.'],
  ['05-Mockup', 'Semua mockup penerapan dalam PNG 2560 × 1440.'],
];
const quick = [
  ['Foto profil WhatsApp & Instagram', '01-Logo/04-Monogram/foto-profil-1080.png'],
  ['Favicon website', '01-Logo/04-Monogram/favicon-32.png'],
  ['Header website & invoice', '01-Logo/02-Logo-Horizontal/*.svg'],
  ['Sampul, banner, kartu nama', '01-Logo/01-Logo-Utama/uwais-logo-utama-asli-1080.png'],
  ['Swatch untuk desainer', '02-Warna/Uwais-Palet.ase'],
];
S.push(slide('', `${chrome('Lampiran')}
<div class="body kit">
  <div>
    <p class="eyebrow">Lampiran</p>
    <h2 class="t">Isi paket berkas.</h2>
    <ul class="kit-list">${kit.map(([f, d]) => `<li>${ic(I.folder, 20)}<span><strong>${f}</strong>${d}</span></li>`).join('')}</ul>
  </div>
  <div class="kit-quick">
    <p class="label" style="margin-bottom:12px">Pakai berkas yang mana?</p>
    <table class="lines">${quick.map(([a, b]) => `<tr><th>${a}</th><td><code>${b}</code></td></tr>`).join('')}</table>
  </div>
</div>`));

// Penutup
S.push(slide('deep closing', `
<div class="top"><span>Penutup</span><span>Pedoman Identitas Brand</span></div>
<div class="cl-panel"><img src="${A.logo}" alt="Logo Uwais Raja Ampat Trip"></div>
<div class="cl-text">
  <p class="eyebrow" style="color:var(--gold-300)">Terima kasih</p>
  <h2 class="cl-t">Raja Ampat<br>Seutuhnya.</h2>
  <p class="label" style="color:var(--gold-300);margin-top:28px">Langkah berikutnya</p>
  <ol class="cl-steps">
    <li>Persetujuan logo, warna, dan slogan.</li>
    <li>Jiplak logo utama ke vektor untuk cetak besar — tanpa mengubah bentuk.</li>
    <li>Sesi foto di trip berikutnya: lanskap, bawah laut, dan tamu.</li>
    <li>Website fase 1: jadwal open trip, private trip, dan pemesanan via WhatsApp.</li>
  </ol>
</div>
<img class="div-wave" src="${A.wave}" alt="">
<div class="foot"><span class="brandline"><img src="${A.monoIvory}" alt="" width="20" height="20">Uwais Raja Ampat Trip</span><span class="pg">{{PG}}</span></div>`));

// ---------- penomoran ----------
let html = S.map((s, i) => s.replace('{{PG}}', String(i + 1).padStart(2, '0'))).join('\n');
S.forEach((s, i) => { const m = s.match(/<p class="div-num">(\d\d)<\/p>/); if (m) html = html.replace(`{{SEC${m[1]}}}`, String(i + 1).padStart(2, '0')); });

const css = `
@page { size: 1280px 720px; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
@media screen { body { background: #3a3f47; padding: 24px 0; } .slide { margin: 0 auto 24px; box-shadow: 0 10px 30px rgba(0,0,0,.35); } }
h1, h2, h3, h4, p, ul, ol, dl, dd { margin: 0; padding: 0; }
ul, ol { list-style: none; }
.ic { flex: none; }
.slide { position: relative; width: 1280px; height: 720px; overflow: hidden; background: var(--surface); color: var(--ink); font-family: var(--font-sans); break-after: page; }
.slide:last-child { break-after: auto; }
.ivory { background: var(--surface-ivory); } .sand { background: var(--surface-sand); }
.deep { background: var(--navy-900); color: var(--on-navy); }
.top { position: absolute; top: 34px; left: 64px; right: 64px; display: flex; justify-content: space-between; align-items: center; font: 600 12px/16px var(--font-display); letter-spacing: .18em; text-transform: uppercase; color: var(--gold-700); z-index: 3; }
.top span:last-child { font: 500 12px/16px var(--font-sans); letter-spacing: .02em; text-transform: none; color: var(--ink-muted); }
.deep .top { color: var(--gold-300); } .deep .top span:last-child { color: var(--on-navy-muted); }
.foot { position: absolute; bottom: 26px; left: 64px; right: 64px; display: flex; justify-content: space-between; align-items: center; font: 500 12px/16px var(--font-sans); color: var(--ink-muted); z-index: 3; }
.brandline { display: inline-flex; align-items: center; gap: 8px; }
.pg { font-weight: 700; color: var(--navy-700); font-variant-numeric: tabular-nums; }
.deep .foot { color: var(--on-navy-muted); } .deep .pg { color: var(--gold-300); }
.body { position: absolute; top: 92px; left: 64px; right: 64px; bottom: 70px; }
.t { font: 600 42px/50px var(--font-display); color: var(--navy-700); letter-spacing: .01em; text-wrap: balance; margin-top: 8px; }
.t-sm { font: 600 30px/38px var(--font-display); color: var(--navy-700); text-wrap: balance; margin-top: 8px; }
.lead { font: 400 18px/28px var(--font-sans); color: var(--ink-muted); text-wrap: pretty; }
.eyebrow { font: 600 13px/16px var(--font-display); letter-spacing: .18em; text-transform: uppercase; color: var(--gold-700); }
.p { font: 400 16px/26px var(--font-sans); color: var(--ink); }
.small { font: 400 14px/22px var(--font-sans); color: var(--ink-muted); }
.cap { font: 500 12px/16px var(--font-sans); color: var(--ink-muted); }
.label { font: 700 15px/22px var(--font-sans); color: var(--navy-700); }
.orn { display: block; width: 220px; height: auto; }
.okline, .noline { display: flex; align-items: center; gap: 8px; font: 600 14px/20px var(--font-sans); margin-top: 12px; }
.okline { color: var(--success); } .noline { color: var(--danger); }
.okline span, .noline span { color: var(--ink); }
table { border-collapse: collapse; width: 100%; }
.lines th, .lines td { text-align: left; padding: 11px 0; border-bottom: 1px solid var(--line); vertical-align: top; font: 400 15px/22px var(--font-sans); }
.lines th { font-weight: 600; color: var(--ink-muted); width: 46%; padding-right: 16px; }
.lines td { color: var(--navy-700); font-weight: 700; }
code { font: 500 11.5px/17px ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--navy-700); background: var(--surface-ivory); padding: 2px 6px; border-radius: 4px; }

/* sampul */
.cover .cv-logo { position: absolute; left: 40px; top: 20px; width: 620px; height: 620px; }
.cover .cv-logo img { width: 100%; height: 100%; display: block; }
.cover .cv-text { position: absolute; left: 690px; right: 64px; top: 0; bottom: 70px; display: flex; flex-direction: column; justify-content: center; gap: 0; }
.cv-title { font: 600 66px/70px var(--font-display); color: var(--navy-700); margin: 18px 0 22px; letter-spacing: .01em; }
.cv-sub { font: 400 20px/30px var(--font-sans); color: var(--ink); margin-top: 22px; max-width: 470px; text-wrap: balance; }
.cv-meta { font: 500 13px/20px var(--font-sans); color: var(--ink-muted); margin-top: 48px; padding-top: 18px; border-top: 1px solid var(--line); }
.cv-wave { position: absolute; left: 0; bottom: 0; width: 100%; height: 56px; }

/* pemisah bagian */
.divider .div-num { position: absolute; left: 60px; top: 110px; font: 600 220px/1 var(--font-display); color: var(--gold-500); letter-spacing: -.02em; }
.divider .div-title { position: absolute; left: 64px; top: 372px; font: 600 72px/80px var(--font-display); color: var(--on-navy); }
.divider .div-desc { position: absolute; left: 66px; top: 470px; max-width: 620px; font: 400 20px/30px var(--font-sans); color: var(--on-navy-muted); }
.divider .div-mono { position: absolute; right: 64px; top: 120px; width: 300px; opacity: .22; border-radius: 40px; }
.div-wave { position: absolute; left: 0; bottom: 0; width: 100%; height: 110px; }
.divider .foot { bottom: 22px; z-index: 4; }

/* daftar isi */
.toc-grid { display: grid; grid-template-columns: 400px 1fr; gap: 96px; align-items: center; }
.toc-list li { display: grid; grid-template-columns: 64px 1fr 40px; align-items: center; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--line); }
.toc-list li:first-child { border-top: 1px solid var(--line); }
.toc-n { font: 600 30px/1 var(--font-display); color: var(--gold-500); }
.toc-list strong { display: block; font: 700 19px/26px var(--font-sans); color: var(--navy-700); }
.toc-p { font: 700 14px/1 var(--font-sans); color: var(--ink-muted); text-align: right; font-variant-numeric: tabular-nums; }

/* tentang */
.about { display: grid; grid-template-columns: 1fr 470px; gap: 72px; align-items: center; }
.about-block { margin-top: 26px; }
.quote { font: 600 21px/32px var(--font-sans); color: var(--navy-700); margin-top: 6px; }
.about-cards { display: grid; gap: 18px; }
.acard { background: var(--surface-ivory); border-radius: var(--radius-lg); padding: 24px 26px; }
.acard-t { font: 600 26px/32px var(--font-display); color: var(--navy-700); margin: 12px 0 6px; }
.ticks { display: grid; gap: 6px; margin-top: 12px; }
.ticks li { display: flex; align-items: center; gap: 8px; font: 500 14px/20px var(--font-sans); color: var(--ink); }
.ticks .ic { color: var(--success); }

/* cerita logo */
.story { display: grid; grid-template-columns: 540px 1fr; gap: 40px; align-items: center; }
.story-logo { width: 540px; height: 540px; margin-left: -24px; }
.story-logo img { width: 100%; height: 100%; display: block; }
.story-list { display: grid; gap: 12px; margin-top: 22px; }
.story-list li { display: grid; grid-template-columns: 120px 1fr; gap: 18px; align-items: center; }
.story-list strong { display: block; font: 700 16px/22px var(--font-sans); color: var(--navy-700); }
.story-list li > span:last-child { font: 400 14px/21px var(--font-sans); color: var(--ink-muted); }
.crop { display: block; border-radius: var(--radius-md); background-color: #fff; background-repeat: no-repeat; box-shadow: inset 0 0 0 1px var(--line); }

/* kepribadian */
.persona { display: grid; grid-template-columns: 420px 1fr; gap: 80px; align-items: center; }
.ptable { background: #fff; border-radius: var(--radius-lg); padding: 8px 28px; }
.prow { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; padding: 16px 0; border-bottom: 1px solid var(--line); }
.prow:last-child { border-bottom: 0; }
.phead span { font: 600 12px/16px var(--font-display); letter-spacing: .18em; text-transform: uppercase; color: var(--gold-700); }
.pyes, .pno { display: flex; align-items: center; gap: 10px; font: 600 17px/24px var(--font-sans); }
.pyes { color: var(--navy-700); } .pyes .ic { color: var(--success); }
.pno { color: var(--ink-muted); font-weight: 500; } .pno .ic { color: var(--danger); }

/* slogan */
.slogan { display: grid; grid-template-columns: 1fr 460px; gap: 72px; align-items: center; }
.slogan-main { font: 600 76px/82px var(--font-display); color: var(--navy-700); margin-top: 14px; }
.slogan-sub { font: 500 22px/32px var(--font-sans); color: var(--ink); max-width: 520px; text-wrap: balance; }
.slogan-side { background: var(--surface-ivory); border-radius: var(--radius-lg); padding: 28px 30px; }
.slogan-side .p { margin: 8px 0 14px; }

/* logo utama */
.primary { display: grid; grid-template-columns: 560px 1fr; gap: 48px; align-items: center; }
.primary-logo { width: 560px; height: 560px; margin: -10px 0 0 -30px; }
.primary-logo img { width: 100%; height: 100%; display: block; }
.spec { margin-top: 24px; border-top: 1px solid var(--line); }
.spec div { display: grid; grid-template-columns: 150px 1fr; gap: 16px; padding: 11px 0; border-bottom: 1px solid var(--line); }
.spec dt { font: 600 14px/21px var(--font-sans); color: var(--ink-muted); }
.spec dd { font: 500 14px/21px var(--font-sans); color: var(--ink); }

/* keluarga logo */
.fam-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 40px; }
.fam-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-top: 36px; }
.fam-img { height: 240px; display: grid; place-items: center; background: #fff; border-radius: var(--radius-lg); margin-bottom: 16px; }
.fam-monos { display: flex; align-items: center; justify-content: center; gap: 10px; }
.fam .small { margin-top: 4px; }

/* ruang kosong */
.clear { display: grid; grid-template-columns: 1fr 420px; gap: 72px; }
.cs-wrap { margin-top: 28px; }
.cs-outer { position: relative; display: inline-block; padding: 32px; border: 1.5px dashed var(--gold-500); background: repeating-linear-gradient(45deg, rgba(172,136,88,.07) 0 8px, transparent 8px 16px); }
.cs-inner { outline: 1px dashed var(--lagoon-600); background: #fff; }
.cs-x { position: absolute; font: 700 13px/1 var(--font-sans); color: var(--gold-700); }
.cs-xt { top: 10px; left: 50%; } .cs-xb { bottom: 9px; left: 50%; } .cs-xl { left: 12px; top: 50%; } .cs-xr { right: 12px; top: 50%; }
.mins { border-left: 1px solid var(--line); padding-left: 48px; }
.min-row { display: grid; grid-template-columns: 150px 1fr; align-items: center; gap: 20px; padding: 18px 0; border-bottom: 1px solid var(--line); }
.min-row:first-of-type { margin-top: 16px; }
.min-monos { display: flex; align-items: flex-end; gap: 16px; }

/* latar */
.bg-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-top: 36px; }
.bg-tile { position: relative; height: 330px; border-radius: var(--radius-lg); display: grid; place-items: center; overflow: hidden; }
.panel-w { background: #fff; border-radius: var(--radius-md); padding: 10px; display: block; box-shadow: var(--shadow-sm); }
.panel-w img { display: block; }
.bg-photo { background: url(${A.scene}) center / cover; }
.bg-ov { position: absolute; inset: 0; background: rgba(6,31,61,.55); }

/* larangan */
.dont-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px 24px; margin-top: 30px; }
.dont-tile { position: relative; height: 158px; border-radius: var(--radius-lg); background: var(--surface-ivory); display: grid; place-items: center; overflow: hidden; }
.dont-tile.bg-photo { background: url(${A.scene}) center / cover; }
.dont-x { position: absolute; top: 10px; right: 10px; width: 28px; height: 28px; border-radius: 999px; display: grid; place-items: center; background: var(--danger); color: #fff; }
.dont-grid .noline { margin-top: 10px; }
.fake { display: inline-flex; align-items: center; gap: 12px; font: italic 700 34px/1 Arial, sans-serif; color: var(--navy-700); }
.fake small { display: block; font: 400 14px/1.4 "Comic Sans MS", cursive; color: var(--gold-500); }

/* palet */
.sw-row { display: flex; gap: 12px; height: 390px; margin-top: 34px; }
.sw { position: relative; border-radius: var(--radius-lg); padding: 20px; display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; }
.sw-on { color: var(--on-navy); } .sw-dark { color: var(--navy-900); } .sw-navy { color: var(--navy-700); box-shadow: inset 0 0 0 1px var(--line); }
.sw-name { font: 600 19px/24px var(--font-display); }
.sw-tok { font: 600 12px/16px var(--font-sans); opacity: .85; }
.sw-val { font: 500 12.5px/19px var(--font-sans); margin-top: 8px; font-variant-numeric: tabular-nums; }
.ratio { display: flex; height: 76px; border-radius: var(--radius-lg); overflow: hidden; margin-top: 30px; box-shadow: inset 0 0 0 1px var(--line); }
.ratio span { display: flex; align-items: center; gap: 8px; padding: 0 20px; font: 500 15px/20px var(--font-sans); white-space: nowrap; }
.ratio b { font: 600 24px/1 var(--font-display); }
.sup-row { display: grid; grid-template-columns: repeat(6, 1fr); gap: 16px; margin-top: 30px; }
.sup { display: grid; gap: 2px; }
.sup-chip { height: 84px; border-radius: var(--radius-md); margin-bottom: 8px; }
.pairs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 28px; }
.pair { display: flex; align-items: center; gap: 14px; height: 92px; padding: 0 18px; border-radius: var(--radius-lg); }
.pair b { font: 600 38px/1 var(--font-display); }
.pair span { font: 500 13px/18px var(--font-sans); }
.pair-bad span strong { color: var(--danger); }

/* tipografi */
.typo { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: auto auto; gap: 20px 28px; align-content: center; }
.tcard { border: 1px solid var(--line); border-radius: var(--radius-lg); padding: 28px 32px; display: flex; flex-direction: column; gap: 20px; }
.tc-head { display: grid; grid-template-columns: auto 1fr; gap: 20px; align-items: center; }
.aa { font-size: 136px; line-height: 1; color: var(--navy-700); }
.tc-name { font: 700 30px/36px var(--font-sans); color: var(--navy-700); margin-bottom: 6px; }
.glyphs { font-size: 23px; line-height: 36px; color: var(--ink); letter-spacing: .02em; }
.weights { display: flex; gap: 24px; font-size: 20px; color: var(--navy-700); padding: 12px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.typo-note { grid-column: 1 / -1; }
.hier { display: grid; grid-template-columns: 1fr 440px; gap: 64px; align-items: center; }
.hier-demo { background: var(--surface-ivory); border-radius: var(--radius-lg); padding: 36px 40px; }
.hier-foot { display: flex; align-items: flex-end; justify-content: space-between; margin-top: 26px; padding-top: 18px; border-top: 1px solid var(--line); }
.scale th, .scale td { text-align: left; padding: 8px 0; border-bottom: 1px solid var(--line); font: 400 14px/20px var(--font-sans); }
.scale th { font: 600 13px/20px ui-monospace, Menlo, monospace; color: var(--navy-700); width: 120px; }
.scale td { color: var(--ink-muted); } .scale .num { text-align: right; color: var(--ink); font-weight: 600; font-variant-numeric: tabular-nums; }

/* grafis */
.gfx-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; margin-top: 24px; }
.gcard { display: flex; gap: 24px; align-items: center; background: #fff; border-radius: var(--radius-lg); padding: 16px 24px 16px 16px; height: 222px; }
.gcard .small { margin-top: 6px; }
.g-wave { width: 160px; height: 190px; flex: none; border-radius: var(--radius-md); overflow: hidden; background: var(--navy-700); display: flex; flex-direction: column; }
.g-wave img { width: 100%; height: 70px; margin-top: 24px; background: var(--surface-ivory); }
.g-orn { width: 160px; height: 190px; text-align: center; flex: none; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 10px; background: var(--surface-ivory); border-radius: var(--radius-md); }
.g-orn span { font: 600 12px/16px var(--font-display); letter-spacing: .14em; color: var(--navy-700); text-transform: uppercase; }
.g-orn img { width: 130px !important; }

/* foto */
.ph-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 28px; }
.ph { position: relative; height: 230px; border-radius: var(--radius-lg); overflow: hidden; margin-bottom: 14px; }
.ph > img, .ph > svg { width: 100%; height: 100%; object-fit: cover; display: block; }
.ph-rules { display: flex; gap: 28px; margin-top: 22px; padding-top: 4px; border-top: 1px solid var(--line); }

/* nada */
.tone { display: grid; grid-template-columns: 440px 1fr; gap: 64px; align-items: center; }
.tone-pairs { display: grid; gap: 14px; }
.tp { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.tp p { display: flex; gap: 10px; align-items: flex-start; padding: 14px 16px; border-radius: var(--radius-md); font: 500 15px/22px var(--font-sans); }
.tp-yes { background: var(--success-soft); color: var(--ink); } .tp-yes .ic { color: var(--success); margin-top: 2px; }
.tp-no { background: var(--danger-soft); color: var(--ink-muted); } .tp-no .ic { color: var(--danger); margin-top: 2px; }
.sapa td { font-size: 17px; }

/* mockup umum */
.mock .mt { position: absolute; z-index: 2; }
.mock-foot { display: inline-flex; gap: 14px; align-items: center; }
.deep .mock-foot { color: var(--on-navy-muted); }
.mt-title { font: 600 30px/38px var(--font-display); color: var(--navy-700); margin: 6px 0 8px; }
.deep .mt-title { color: var(--on-navy); } .deep .mt .small { color: var(--on-navy-muted); } .deep .mt .eyebrow { color: var(--gold-300); }
.mock-note { position: absolute; }
.phone { position: absolute; width: 300px; height: 612px; border-radius: 46px; background: #15181d; padding: 11px; box-shadow: 0 40px 70px -24px rgba(6,31,61,.55), 0 0 0 2px #2b3038 inset; z-index: 1; }
.phone::before { content: ""; position: absolute; top: 20px; left: 50%; width: 84px; height: 22px; margin-left: -42px; border-radius: 20px; background: #15181d; z-index: 5; }
.screen { position: relative; width: 100%; height: 100%; border-radius: 36px; overflow: hidden; background: #fff; }

/* kartu nama */
.bc { position: absolute; width: 470px; height: 287px; border-radius: 10px; box-shadow: 0 34px 60px -20px rgba(6,31,61,.45), 0 4px 10px rgba(6,31,61,.12); overflow: hidden; }
.bc-back { left: 380px; top: 78px; background: #fff; transform: rotate(-6deg); display: grid; place-items: center; }
.bc-back img { width: 272px; height: 272px; }
.bc-front { left: 700px; top: 352px; background: var(--navy-900); color: var(--on-navy); transform: rotate(4deg); padding: 30px 34px; }
.bcf-logo { width: 190px; display: block; }
.bcf-name { margin-top: 22px; }
.bcf-name p { font: 700 21px/26px var(--font-sans); }
.bcf-name span { font: 600 11px/16px var(--font-display); letter-spacing: .18em; text-transform: uppercase; color: var(--gold-300); }
.bcf-list { position: absolute; right: 28px; top: 32px; display: grid; gap: 9px; font: 500 12.5px/16px var(--font-sans); color: var(--on-navy-muted); }
.bcf-list li { display: flex; align-items: center; gap: 8px; } .bcf-list .ic { color: var(--gold-300); }
.bcf-wave { position: absolute; left: 0; bottom: 0; width: 100%; height: 44px; }

/* instagram */
.ig { padding-top: 40px; font-family: var(--font-sans); }
.ig-bar { display: flex; justify-content: space-between; align-items: center; padding: 0 16px 8px; font: 700 15px/20px var(--font-sans); color: var(--ink); }
.ig-prof { display: flex; align-items: center; gap: 12px; padding: 4px 16px; }
.ig-prof b { display: block; font: 700 13px/18px var(--font-sans); color: var(--ink); }
.ig-av { width: 62px; height: 62px; border-radius: 50%; padding: 3px; box-shadow: 0 0 0 2px var(--gold-500); flex: none; }
.ig-av img { width: 100%; height: 100%; border-radius: 50%; display: block; }
.ig-bio { padding: 8px 16px 0; font: 400 11.5px/16px var(--font-sans); color: var(--ink); }
.ig-btns { display: grid; grid-template-columns: 1fr 1fr 34px; gap: 6px; padding: 10px 16px; }
.ig-b { display: grid; place-items: center; height: 28px; border-radius: 8px; background: var(--surface-ivory); font: 700 11.5px/1 var(--font-sans); color: var(--ink); }
.ig-b--p { background: var(--navy-700); color: #fff; } .ig-b .ic { color: var(--whatsapp); }
.ig-hl { display: flex; gap: 12px; padding: 2px 16px 10px; }
.ig-hl span { display: grid; justify-items: center; gap: 4px; font: 500 10px/12px var(--font-sans); color: var(--ink); }
.ig-hl i { width: 46px; height: 46px; border-radius: 50%; display: grid; place-items: center; box-shadow: 0 0 0 1.5px #fff, 0 0 0 3px var(--line); }
.ig-hl img { width: 26px; }
.ig-tabs { display: grid; place-items: center; height: 30px; border-top: 1px solid var(--line); color: var(--ink); box-shadow: inset 0 -2px 0 var(--ink); width: 33.3%; }
.ig-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; }
.igt { aspect-ratio: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 6px; overflow: hidden; }
.igt-e { font: 600 7px/10px var(--font-display); letter-spacing: .14em; text-transform: uppercase; }
.igt-t { font: 600 12px/14px var(--font-display); color: #fff; margin-top: 3px; }
.igt-q { font: 600 11px/14px var(--font-display); color: var(--navy-700); }
.post { position: absolute; left: 486px; top: 92px; width: 380px; height: 380px; background: var(--navy-900); color: var(--on-navy); border-radius: 6px; padding: 28px; box-shadow: 0 30px 60px -24px rgba(6,31,61,.5); overflow: hidden; }
.post-photo { position: absolute; right: 22px; top: 22px; width: 128px; height: 176px; aspect-ratio: auto; border: 2px solid var(--gold-300); }
.post-t { font: 600 34px/38px var(--font-display); margin-top: 8px; }
.post-dates { display: grid; gap: 6px; width: 300px; }
.post-dates li { display: flex; justify-content: space-between; align-items: center; font: 600 13px/18px var(--font-sans); padding-bottom: 6px; border-bottom: 1px solid rgba(191,203,218,.25); }
.post-price { margin-top: 12px; font: 400 13px/18px var(--font-sans); color: var(--on-navy-muted); }
.post-price b { font: 800 18px/22px var(--font-sans); color: var(--gold-300); }
.post-foot { position: absolute; left: 28px; right: 22px; bottom: 18px; display: flex; justify-content: space-between; align-items: center; font: 600 11px/14px var(--font-display); letter-spacing: .12em; text-transform: uppercase; color: var(--gold-300); }
.post-foot img { width: 34px; border-radius: 6px; }
.igstory { position: absolute; left: 900px; top: 84px; width: 250px; height: 444px; background: var(--surface-ivory); border-radius: 18px; padding: 18px; display: flex; flex-direction: column; gap: 8px; box-shadow: 0 30px 60px -24px rgba(6,31,61,.45); }
.story-ph { width: 100%; height: 190px; aspect-ratio: auto; }
.story-t { font: 600 22px/26px var(--font-display); color: var(--navy-700); }
.story-cta { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 40px; border-radius: 999px; background: var(--whatsapp); color: #fff; font: 700 13px/1 var(--font-sans); margin-top: 6px; }

/* whatsapp */
.mock-bg-lagoon { position: absolute; inset: 0; background: var(--lagoon-100); }
.mock-bg-lagoon::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 240px; background: var(--navy-700); }
.wa-prof { padding: 44px 18px 0; display: flex; flex-direction: column; }
.wa-top { display: flex; justify-content: space-between; color: var(--ink); }
.wa-av { width: 104px; height: 104px; border-radius: 50%; overflow: hidden; align-self: center; margin-top: 4px; }
.wa-av img { width: 100%; height: 100%; display: block; }
.wa-name { text-align: center; font: 700 17px/24px var(--font-sans); color: var(--ink); margin-top: 10px; }
.wa-acts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 14px 0 6px; }
.wa-acts span { display: grid; justify-items: center; gap: 4px; padding: 10px 0; border: 1px solid var(--line); border-radius: 12px; font: 600 11px/14px var(--font-sans); color: var(--ink); }
.wa-acts .ic { color: var(--whatsapp); }
.wa-sec { padding: 12px 0; border-top: 6px solid var(--surface-ivory); margin: 0 -18px; padding-left: 18px; padding-right: 18px; display: grid; gap: 6px; }
.wa-desc { font: 500 13px/19px var(--font-sans); color: var(--ink); }
.wa-sec .cap { display: flex; align-items: center; gap: 4px; }
.wa-h { font: 700 13px/18px var(--font-sans); color: var(--ink); }
.wa-cat { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.wa-cat span { display: grid; gap: 4px; font: 600 10px/13px var(--font-sans); color: var(--ink); }
.wa-cat i { display: block; height: 70px; border-radius: 8px; aspect-ratio: auto; }
.wa-chat { display: flex; flex-direction: column; background: var(--surface-ivory); }
.wa-head { display: flex; align-items: center; gap: 8px; padding: 42px 12px 10px; background: var(--navy-700); color: #fff; }
.wa-head b { display: block; font: 700 13px/16px var(--font-sans); } .wa-head small { font: 400 10.5px/14px var(--font-sans); color: var(--on-navy-muted); }
.wa-hav { width: 34px; height: 34px; border-radius: 50%; overflow: hidden; } .wa-hav img { width: 100%; display: block; }
.wa-body { flex: 1; padding: 12px 10px; display: flex; flex-direction: column; gap: 8px; }
.bub { position: relative; max-width: 86%; padding: 8px 10px 16px; border-radius: 10px; font: 400 12px/17px var(--font-sans); color: var(--ink); box-shadow: 0 1px 1px rgba(6,31,61,.08); }
.bub i { position: absolute; right: 8px; bottom: 3px; font: 400 9px/1 var(--font-sans); font-style: normal; color: var(--ink-muted); }
.bub.in { background: #fff; align-self: flex-start; border-top-left-radius: 2px; }
.bub.out { background: var(--gold-100); align-self: flex-end; border-top-right-radius: 2px; }
.bub.card { display: grid; gap: 3px; padding: 6px 6px 18px; width: 86%; }
.bub.card .uw-photo { aspect-ratio: auto; height: 88px; border-radius: 6px; }
.bub.card b { font: 700 12px/16px var(--font-sans); color: var(--navy-700); padding: 4px 4px 0; }
.bub.card span { font: 400 10.5px/14px var(--font-sans); color: var(--ink-muted); padding: 0 4px; }
.bub.card strong { font: 800 12.5px/16px var(--font-sans); color: var(--navy-700); padding: 0 4px; }
.wa-input { display: flex; gap: 6px; padding: 8px 10px 20px; }
.wa-input span { flex: 1; height: 36px; border-radius: 18px; background: #fff; display: flex; align-items: center; padding: 0 14px; font: 400 12px/1 var(--font-sans); color: var(--ink-muted); }
.wa-input b { width: 36px; height: 36px; border-radius: 50%; background: var(--whatsapp); color: #fff; display: grid; place-items: center; }

/* website */
.laptop { position: absolute; left: 64px; top: 176px; width: 860px; }
.lap-screen { width: 820px; height: 500px; margin: 0 auto; background: #15181d; border-radius: 18px 18px 6px 6px; padding: 14px; box-shadow: 0 0 0 2px #2b3038 inset; }
.lap-view { width: 792px; height: 472px; overflow: hidden; background: #fff; border-radius: 4px; }
.lap-view .site { transform: scale(.61875); transform-origin: 0 0; }
.lap-base { width: 860px; height: 18px; background: #c9ced6; border-radius: 0 0 16px 16px; position: relative; box-shadow: 0 24px 40px -14px rgba(0,0,0,.6); }
.lap-base::before { content: ""; position: absolute; left: 50%; top: 0; width: 120px; height: 7px; margin-left: -60px; background: #aab0b9; border-radius: 0 0 8px 8px; }
.site { background: #fff; color: var(--ink); }
.s-hero { display: grid; grid-template-columns: 520px 1fr; gap: 40px; align-items: center; padding: 20px 80px 12px 40px; }
.s-logo { width: 520px; height: 520px; display: block; }
.s-h1 { font: 600 68px/72px var(--font-display); color: var(--navy-700); margin-top: 12px; }
.s-lead { font: 400 19px/30px var(--font-sans); color: var(--ink-muted); max-width: 560px; }
.s-trust { display: flex; gap: 24px; margin-top: 28px; font: 600 15px/20px var(--font-sans); color: var(--ink); }
.s-trust li { display: flex; align-items: center; gap: 8px; } .s-trust .ic { color: var(--lagoon-600); }
.s-sched { padding: 10px 80px 40px; }
.s-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 24px; }
.s-card { background: #fff; border-radius: var(--radius-lg); overflow: hidden; }
.phone-sm { width: 236px; height: 484px; border-radius: 38px; padding: 9px; }
.phone-sm::before { top: 16px; width: 64px; height: 18px; margin-left: -32px; }
.phone-sm .screen { border-radius: 30px; }
.m-view { width: 218px; height: 466px; overflow: hidden; }
.m-view .site { transform: scale(.559); transform-origin: 0 0; height: 834px; position: relative; }
.m-head { display: flex; justify-content: space-between; align-items: center; padding: 52px 16px 10px; border-bottom: 1px solid var(--line); }
.m-hero { padding: 8px 20px 20px; text-align: center; }
.m-logo { width: 300px; height: 300px; display: block; margin: 0 auto; }
.m-h1 { font: 600 38px/42px var(--font-display); color: var(--navy-700); margin: 8px 0 10px; }
.m-lead { font: 400 16px/25px var(--font-sans); color: var(--ink-muted); margin-bottom: 20px; }
.m-fab { position: absolute; right: 16px; bottom: 22px; }

/* seragam */
.shirt { position: absolute; filter: drop-shadow(0 24px 30px rgba(6,31,61,.28)); }
.shirt-cap { text-align: center; margin-top: 4px; filter: none; }
.lanyard { position: absolute; }
.idcard { position: absolute; left: 905px; top: 276px; width: 210px; height: 334px; background: #fff; border-radius: 14px; overflow: hidden; box-shadow: 0 30px 50px -18px rgba(6,31,61,.45); display: flex; flex-direction: column; align-items: center; }
.id-top { width: 100%; height: 92px; background: var(--navy-700); display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding-bottom: 14px; gap: 12px; }
.id-top img { width: 150px; }
.id-slot { width: 46px; height: 8px; border-radius: 6px; background: var(--surface-ivory); }
.id-photo { width: 92px; height: 92px; border-radius: 50%; margin-top: 18px; display: grid; place-items: center; background: var(--lagoon-100); color: var(--lagoon-600); box-shadow: 0 0 0 4px #fff; }
.id-name { font: 700 17px/22px var(--font-sans); color: var(--navy-700); margin-top: 12px; }
.id-wave { position: absolute; left: 0; bottom: 0; width: 100%; height: 30px; }

/* merchandise */
.tote { position: absolute; left: 100px; top: 70px; width: 300px; filter: drop-shadow(0 26px 30px rgba(6,31,61,.25)); }
.tote-h { display: block; margin-bottom: -14px; }
.tote-bag { width: 300px; height: 340px; background: #fff; border-radius: 6px; display: grid; place-items: center; box-shadow: inset 0 -12px 0 #F4F1EA; }
.tote-bag img { width: 240px; height: 240px; }
.capw { position: absolute; left: 440px; top: 150px; filter: drop-shadow(0 22px 24px rgba(6,31,61,.3)); }
.tumbler { position: absolute; left: 760px; top: 90px; width: 112px; height: 420px; filter: drop-shadow(0 26px 26px rgba(6,31,61,.3)); }
.tb-lid { display: block; height: 46px; margin: 0 6px; border-radius: 14px 14px 4px 4px; background: var(--gold-300); }
.tb-body { position: relative; display: block; height: 370px; border-radius: 6px 6px 20px 20px; background: var(--navy-900); overflow: hidden; }
.tb-body img { position: absolute; left: 50%; top: 50%; width: 290px; transform: translate(-50%, -50%) rotate(-90deg); }
.stickers { position: absolute; left: 930px; top: 90px; width: 290px; height: 470px; }
.st { position: absolute; display: grid; place-items: center; background: #fff; box-shadow: 0 10px 18px -6px rgba(6,31,61,.35); }
.st-round { left: 10px; top: 0; width: 130px; height: 130px; border-radius: 50%; padding: 8px; transform: rotate(-8deg); }
.st-round img { width: 100%; border-radius: 50%; }
.st-logo { left: 140px; top: 40px; width: 150px; height: 150px; border-radius: 50%; transform: rotate(6deg); }
.st-logo img { width: 140px; }
.st-oval { align-content: center; left: 0; top: 200px; width: 260px; height: 110px; border-radius: 999px; background: var(--surface-ivory); gap: 6px; transform: rotate(-4deg); box-shadow: 0 0 0 6px #fff, 0 10px 18px -6px rgba(6,31,61,.35); }
.st-oval b { font: 600 18px/22px var(--font-display); color: var(--navy-700); }
.st-oval img { width: 150px; }
.st-rect { left: 30px; top: 340px; width: 250px; height: 96px; border-radius: 12px; transform: rotate(5deg); }
.st-rect img { width: 210px; }

/* e-voucher & banner */
.ticket { position: absolute; left: 80px; top: 120px; width: 720px; height: 320px; display: grid; grid-template-columns: 1fr 200px; filter: drop-shadow(0 26px 30px rgba(6,31,61,.28)); }
.tk-main { background: #fff; border-radius: 16px 0 0 16px; padding: 26px 30px; border-right: 2px dashed var(--line-strong); }
.tk-row { display: flex; justify-content: space-between; align-items: flex-start; }
.tk-title { font: 700 22px/28px var(--font-sans); color: var(--navy-700); margin: 16px 0 12px; }
.tk-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px 18px; }
.tk-grid dt { font: 600 11px/14px var(--font-sans); color: var(--ink-muted); text-transform: uppercase; letter-spacing: .06em; }
.tk-grid dd { font: 600 14px/20px var(--font-sans); color: var(--ink); margin-top: 2px; }
.tk-foot { display: flex; align-items: center; gap: 12px; margin-top: 18px; font: 600 12px/16px var(--font-display); letter-spacing: .12em; text-transform: uppercase; color: var(--gold-700); }
.tk-stub { background: var(--navy-900); border-radius: 0 16px 16px 0; color: var(--on-navy); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; text-align: center; }
.tk-stub svg { border-radius: 6px; }
.tk-stub p { font: 600 12px/16px var(--font-sans); }
.tk-notch { position: absolute; left: 509px; width: 22px; height: 22px; border-radius: 50%; background: var(--surface-ivory); }
.tk-n1 { top: -11px; } .tk-n2 { bottom: -11px; }
.rollup { position: absolute; left: 900px; top: 70px; width: 280px; }
.ru-face { height: 588px; background: #fff; display: flex; flex-direction: column; padding: 18px 20px 0; box-shadow: 0 30px 50px -20px rgba(6,31,61,.45); }
.ru-logo { width: 190px; height: 190px; align-self: center; }
.ru-t { font: 600 27px/31px var(--font-display); color: var(--navy-700); text-align: center; margin-top: 6px; }
.ru-sub { font: 500 12px/17px var(--font-sans); color: var(--ink-muted); text-align: center; padding: 0 8px; }
.ru-ph { width: 100%; height: 126px; aspect-ratio: auto; margin-top: 12px; }
.ru-cta { display: flex; align-items: center; gap: 10px; margin: 12px -20px 0; padding: 12px 20px; background: var(--navy-700); color: var(--on-navy); margin-top: auto; }
.ru-cta .ic { color: var(--gold-300); }
.ru-cta span { font: 700 14px/18px var(--font-sans); } .ru-cta small { display: block; font: 500 11px/14px var(--font-sans); color: var(--on-navy-muted); }
.ru-stand { width: 300px; height: 16px; margin-left: -10px; background: #aeb4bd; border-radius: 4px; box-shadow: 0 14px 16px -6px rgba(0,0,0,.35); }

/* lampiran */
.kit { display: grid; grid-template-columns: 1fr 520px; gap: 64px; align-items: center; }
.kit-list { display: grid; gap: 4px; margin-top: 22px; }
.kit-list li { display: grid; grid-template-columns: 28px 1fr; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--line); font: 400 14px/21px var(--font-sans); color: var(--ink-muted); }
.kit-list .ic { color: var(--gold-500); margin-top: 1px; }
.kit-list strong { display: block; font: 700 15px/21px var(--font-sans); color: var(--navy-700); }
.kit-quick { background: var(--surface-ivory); border-radius: var(--radius-lg); padding: 26px 28px; }
.kit-quick .lines th { width: 42%; font-size: 14px; }

/* penutup */
.closing .cl-panel { position: absolute; left: 80px; top: 104px; width: 470px; height: 470px; background: #fff; border-radius: var(--radius-xl); display: grid; place-items: center; }
.closing .cl-panel img { width: 450px; height: 450px; }
.closing .cl-text { position: absolute; left: 630px; right: 64px; top: 120px; }
.cl-t { font: 600 64px/70px var(--font-display); color: var(--on-navy); margin-top: 12px; }
.cl-steps { counter-reset: s; display: grid; gap: 10px; margin-top: 12px; }
.cl-steps li { counter-increment: s; display: grid; grid-template-columns: 30px 1fr; font: 400 16px/24px var(--font-sans); color: var(--on-navy-muted); }
.cl-steps li::before { content: counter(s); font: 600 16px/24px var(--font-display); color: var(--gold-300); }
`;

const doc = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>Uwais Raja Ampat Trip — Pedoman Identitas Brand</title>
<link rel="stylesheet" href="../tokens.css">
<link rel="stylesheet" href="../components/bundle.css">
<style>${css}</style>
</head>
<body>
${html}
</body>
</html>
`;
fs.mkdirSync(DECK_DIR, { recursive: true });
const deckFile = path.join(DECK_DIR, 'index.html');
fs.writeFileSync(deckFile, doc);
console.log(`presentasi: ${S.length} slide → ${path.relative(process.cwd(), deckFile)}`);

if (KIT) {
  const require = createRequire(import.meta.url);
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(deckFile).href, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ media: 'print' });
  // PNG mockup & lembar ringkas
  const shots = await page.$$eval('section.slide[data-png]', els => els.map(e => e.dataset.png));
  for (const rel of shots) {
    const out = path.join(KIT, rel);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await page.locator(`section.slide[data-png="${rel}"]`).screenshot({ path: out });
  }
  const pdf = path.join(KIT, '00-Presentasi', 'Uwais-Raja-Ampat-Trip_Pedoman-Identitas-Brand.pdf');
  fs.mkdirSync(path.dirname(pdf), { recursive: true });
  await page.pdf({ path: pdf, width: '1280px', height: '720px', printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log(`PDF → ${pdf}\nPNG → ${shots.length} berkas`);
}
