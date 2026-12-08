# Presentasi brand identity

`index.html` adalah sumber slide (1280 × 720) pedoman identitas brand. Jangan diedit langsung — ubah `brand/scripts/build-deck.mjs`, lalu bangun ulang.

```bash
node brand/scripts/export-kit.mjs kit/Uwais-Brand-Identity
```

```bash
node brand/scripts/build-deck.mjs kit/Uwais-Brand-Identity
```

Perintah pertama mengekspor logo, palet, dan grafis; perintah kedua menulis `index.html`, PDF ke `00-Presentasi/`, dan PNG mockup ke `05-Mockup/`. Font TTF untuk `03-Tipografi/` diunduh dari Google Fonts (Cinzel, Plus Jakarta Sans) beserta `OFL.txt` masing-masing. Paket jadi ada di `deliverables/`.

Sampul dan penutup memakai logo utama asli (`assets/Logo/uwais-logo-original.png`) tanpa diubah.
