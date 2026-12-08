# DepartureDates

Daftar tanggal keberangkatan open trip yang bisa dipilih, masing-masing dengan sisa kursi dan harga.

- **Yang disediakan pemakai:** tiap tanggal sebagai `<button class="uw-date">` berisi rentang tanggal, keterangan hari, badge status, dan harga. Tanggal terpilih `aria-pressed="true"`; tanggal penuh `disabled` dengan badge "Penuh" dan tautan "Masuk daftar tunggu" di dekatnya.
- Tampilkan langsung di halaman detail (bukan disembunyikan di kalender) karena calon peserta memilih berdasarkan tanggal dan sisa kursi.
- Urutkan dari yang terdekat. Tampilkan 4–6 tanggal, sisanya di balik "Lihat semua jadwal".
- Memilih tanggal memperbarui harga dan total di BookingPanel.
