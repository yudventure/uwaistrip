/**
 * Tabel MySQL Uwais. Dibuat sendiri pada kueri pertama setelah server menyala
 * (CREATE TABLE IF NOT EXISTS), jadi tidak ada langkah impor di hPanel.
 * `database/skema.sql` dibuat dari berkas ini: `npm run db:sql`.
 *
 * Kolom teks panjang (TEXT) dibiarkan boleh NULL karena MySQL lama tidak
 * menerima nilai bawaan untuk TEXT; kode membaca NULL sebagai kosong.
 */
const T = "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";

export const SKEMA: string[] = [
  `CREATE TABLE IF NOT EXISTS trip (
    id VARCHAR(24) NOT NULL PRIMARY KEY,
    slug VARCHAR(120) NOT NULL,
    nama VARCHAR(160) NOT NULL,
    ringkas VARCHAR(400) NOT NULL DEFAULT '',
    hari TINYINT UNSIGNED NOT NULL DEFAULT 1,
    malam TINYINT UNSIGNED NOT NULL DEFAULT 0,
    titik_kumpul VARCHAR(120) NOT NULL DEFAULT 'Sorong',
    tempat_kumpul VARCHAR(160) NOT NULL DEFAULT '',
    jam_kumpul VARCHAR(20) NOT NULL DEFAULT '',
    jam_berangkat VARCHAR(20) NOT NULL DEFAULT '',
    jam_kembali VARCHAR(20) NOT NULL DEFAULT '',
    kuota SMALLINT UNSIGNED NOT NULL DEFAULT 12,
    minimal SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    batas_hari TINYINT UNSIGNED NOT NULL DEFAULT 0,
    harga BIGINT NOT NULL DEFAULT 0,
    lencana VARCHAR(60) NOT NULL DEFAULT '',
    foto VARCHAR(500) NOT NULL DEFAULT '',
    foto_posisi VARCHAR(40) NOT NULL DEFAULT 'center',
    sorotan TEXT NULL,
    intro TEXT NULL,
    itinerary MEDIUMTEXT NULL,
    termasuk TEXT NULL,
    tidak_termasuk TEXT NULL,
    catatan TEXT NULL,
    aktif TINYINT(1) NOT NULL DEFAULT 1,
    urutan INT NOT NULL DEFAULT 0,
    dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    diubah DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY trip_slug (slug)
  ) ${T}`,
  `CREATE TABLE IF NOT EXISTS keberangkatan (
    id VARCHAR(24) NOT NULL PRIMARY KEY,
    trip_id VARCHAR(24) NOT NULL,
    mulai DATE NOT NULL,
    selesai DATE NOT NULL,
    kuota SMALLINT UNSIGNED NOT NULL DEFAULT 12,
    harga BIGINT NULL,
    status VARCHAR(12) NOT NULL DEFAULT 'buka',
    pasti TINYINT(1) NOT NULL DEFAULT 0,
    catatan VARCHAR(500) NOT NULL DEFAULT '',
    dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    diubah DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY keberangkatan_trip (trip_id),
    KEY keberangkatan_mulai (mulai),
    CONSTRAINT keberangkatan_trip_fk FOREIGN KEY (trip_id) REFERENCES trip (id) ON DELETE CASCADE
  ) ${T}`,
  `CREATE TABLE IF NOT EXISTS paket_private (
    id VARCHAR(24) NOT NULL PRIMARY KEY,
    nama VARCHAR(160) NOT NULL,
    untuk VARCHAR(160) NOT NULL DEFAULT '',
    durasi VARCHAR(80) NOT NULL DEFAULT '',
    teks TEXT NULL,
    poin TEXT NULL,
    harga_dari BIGINT NOT NULL DEFAULT 0,
    satuan VARCHAR(80) NOT NULL DEFAULT '/orang',
    aktif TINYINT(1) NOT NULL DEFAULT 1,
    urutan INT NOT NULL DEFAULT 0,
    dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    diubah DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ${T}`,
  `CREATE TABLE IF NOT EXISTS tarif_private (
    id VARCHAR(24) NOT NULL PRIMARY KEY,
    label VARCHAR(60) NOT NULL,
    min_pax SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    max_pax SMALLINT UNSIGNED NULL,
    harga BIGINT NULL,
    urutan INT NOT NULL DEFAULT 0
  ) ${T}`,
  `CREATE TABLE IF NOT EXISTS pesanan (
    id VARCHAR(24) NOT NULL PRIMARY KEY,
    kode VARCHAR(20) NOT NULL,
    jenis VARCHAR(10) NOT NULL DEFAULT 'open',
    trip_id VARCHAR(24) NULL,
    keberangkatan_id VARCHAR(24) NULL,
    paket_id VARCHAR(24) NULL,
    judul VARCHAR(200) NOT NULL DEFAULT '',
    mulai DATE NULL,
    selesai DATE NULL,
    pax SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    nama VARCHAR(120) NOT NULL,
    telepon VARCHAR(40) NOT NULL DEFAULT '',
    email VARCHAR(160) NOT NULL DEFAULT '',
    asal VARCHAR(120) NOT NULL DEFAULT '',
    catatan TEXT NULL,
    catatan_internal TEXT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'baru',
    harga_per_orang BIGINT NULL,
    total BIGINT NULL,
    dp_persen TINYINT UNSIGNED NOT NULL DEFAULT 30,
    sumber VARCHAR(16) NOT NULL DEFAULT 'website',
    contoh TINYINT(1) NOT NULL DEFAULT 0,
    dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    diubah DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY pesanan_kode (kode),
    KEY pesanan_keberangkatan (keberangkatan_id),
    KEY pesanan_status (status),
    KEY pesanan_mulai (mulai)
  ) ${T}`,
  `CREATE TABLE IF NOT EXISTS pembayaran (
    id VARCHAR(24) NOT NULL PRIMARY KEY,
    pesanan_id VARCHAR(24) NOT NULL,
    tanggal DATE NOT NULL,
    jumlah BIGINT NOT NULL,
    jenis VARCHAR(12) NOT NULL DEFAULT 'dp',
    metode VARCHAR(40) NOT NULL DEFAULT 'transfer',
    catatan VARCHAR(300) NOT NULL DEFAULT '',
    oleh VARCHAR(160) NOT NULL DEFAULT '',
    dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY pembayaran_pesanan (pesanan_id),
    KEY pembayaran_tanggal (tanggal),
    CONSTRAINT pembayaran_pesanan_fk FOREIGN KEY (pesanan_id) REFERENCES pesanan (id) ON DELETE CASCADE
  ) ${T}`,
  `CREATE TABLE IF NOT EXISTS peserta (
    id VARCHAR(24) NOT NULL PRIMARY KEY,
    pesanan_id VARCHAR(24) NOT NULL,
    nama VARCHAR(120) NOT NULL,
    telepon VARCHAR(40) NOT NULL DEFAULT '',
    identitas VARCHAR(60) NOT NULL DEFAULT '',
    lahir DATE NULL,
    kelamin CHAR(1) NOT NULL DEFAULT '',
    catatan VARCHAR(300) NOT NULL DEFAULT '',
    urutan INT NOT NULL DEFAULT 0,
    KEY peserta_pesanan (pesanan_id),
    CONSTRAINT peserta_pesanan_fk FOREIGN KEY (pesanan_id) REFERENCES pesanan (id) ON DELETE CASCADE
  ) ${T}`,
  `CREATE TABLE IF NOT EXISTS pengeluaran (
    id VARCHAR(24) NOT NULL PRIMARY KEY,
    keberangkatan_id VARCHAR(24) NULL,
    pesanan_id VARCHAR(24) NULL,
    tanggal DATE NOT NULL,
    kategori VARCHAR(20) NOT NULL DEFAULT 'lainnya',
    jumlah BIGINT NOT NULL,
    catatan VARCHAR(300) NOT NULL DEFAULT '',
    oleh VARCHAR(160) NOT NULL DEFAULT '',
    dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY pengeluaran_keberangkatan (keberangkatan_id),
    KEY pengeluaran_tanggal (tanggal)
  ) ${T}`,
  `CREATE TABLE IF NOT EXISTS riwayat (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    pesanan_id VARCHAR(24) NOT NULL,
    waktu DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    oleh VARCHAR(160) NOT NULL DEFAULT '',
    isi VARCHAR(500) NOT NULL,
    KEY riwayat_pesanan (pesanan_id)
  ) ${T}`,
];

/** Kolom yang ditambahkan setelah rilis pertama: [tabel, kolom, definisi]. Ditambahkan otomatis bila belum ada. */
export const KOLOM_TAMBAHAN: [string, string, string][] = [
  // One Day Trip dan kuota minimal (Desember 2026).
  ["trip", "tempat_kumpul", "VARCHAR(160) NOT NULL DEFAULT ''"],
  ["trip", "jam_kumpul", "VARCHAR(20) NOT NULL DEFAULT ''"],
  ["trip", "jam_berangkat", "VARCHAR(20) NOT NULL DEFAULT ''"],
  ["trip", "jam_kembali", "VARCHAR(20) NOT NULL DEFAULT ''"],
  ["trip", "minimal", "SMALLINT UNSIGNED NOT NULL DEFAULT 0"],
  ["trip", "batas_hari", "TINYINT UNSIGNED NOT NULL DEFAULT 0"],
  ["trip", "catatan", "TEXT NULL"],
  ["keberangkatan", "pasti", "TINYINT(1) NOT NULL DEFAULT 0"],
];
