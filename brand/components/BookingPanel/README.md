# BookingPanel

Panel harga dan pemesanan yang menempel (sticky) di kolom kanan halaman detail trip di desktop, dan menjadi bilah bawah `uw-mbar` di ponsel.

- **Yang disediakan pemakai:** harga per orang, tanggal terpilih (dari DepartureDates), jumlah peserta (stepper), total, tombol utama, dan 2–3 jaminan singkat (DP, reschedule, apa yang termasuk).
- Tombol utama di fase awal adalah **Pesan via WhatsApp** (`uw-btn--wa`) yang membuka chat dengan pesan terisi: nama trip, tanggal, jumlah orang. Setelah pembayaran online tersedia, tombol utama menjadi "Bayar DP" (`uw-btn--primary`) dan WhatsApp turun menjadi tautan.
- Total dihitung langsung; tulis "belum termasuk tiket pesawat ke Sorong" bila memang belum.
- Di ponsel: `uw-mbar` menempel di bawah layar berisi harga + tombol; mengetuknya membuka panel penuh sebagai bottom sheet.
