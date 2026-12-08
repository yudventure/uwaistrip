# Button

Tombol aksi Uwais dalam lima gaya: `uw-btn--primary`, `uw-btn--gold`, `uw-btn--outline`, `uw-btn--wa`, dan `uw-btn--ghost` (di atas navy), plus tombol WhatsApp melayang `uw-fab`.

- **Yang disediakan pemakai:** elemen `<a>` atau `<button>` dengan kelas `uw-btn uw-btn--<gaya>`, teks kata kerja di depan ("Lihat jadwal"). Ikon opsional di kiri.
- **Satu tombol utama per layar.** Latar terang: `uw-btn--primary`. Latar `navy-700`/`navy-900` (bungkus dengan `uw-on-navy`): `uw-btn--gold`, pendampingnya `uw-btn--ghost`.
- `uw-btn--wa` khusus membuka chat WhatsApp dengan pesan terisi (nama trip + tanggal). Jangan pakai hijaunya untuk tombol lain.
- `uw-fab` muncul di semua halaman, pojok kanan bawah, di atas bilah booking mobile.
- Tinggi minimum 48 px (`uw-btn--sm` 44 px). Fokus keyboard memakai `focus-ring` / `focus-ring-on-navy`.
