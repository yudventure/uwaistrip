/**
 * Bentuk data yang dipakai bersama oleh situs publik, dashboard, dan server.
 * Uang selalu dalam rupiah bulat (tanpa sen). Tanggal "YYYY-MM-DD".
 */

export type Hari = { judul: string; teks: string; tag: string[] };

/**
 * Produk open trip (rute tetap, dijual per orang di jadwal tertentu).
 * Trip 1 hari tanpa menginap adalah One Day Trip: `itinerary`-nya dibaca
 * sebagai urutan perhentian hari itu, bukan hari demi hari.
 */
export type Trip = {
  id: string;
  slug: string;
  nama: string;
  ringkas: string;
  hari: number;
  malam: number;
  /** Kota asal, tampil singkat di kartu ("dari Sorong"). */
  titikKumpul: string;
  /** Tempat kumpul lengkap, mis. "Dermaga Usahamina, Sorong". Kosong: pakai titikKumpul. */
  tempatKumpul: string;
  /** Jam kumpul, jam berangkat, dan perkiraan jam kembali, mis. "07.00". Boleh kosong. */
  jamKumpul: string;
  jamBerangkat: string;
  jamKembali: string;
  /** Kursi paling banyak per keberangkatan. */
  kuota: number;
  /** Peserta minimal supaya trip berangkat. 0 = berangkat berapa pun pesertanya. */
  minimal: number;
  /** Kuota minimal harus terkumpul paling lambat H-sekian. 0 = tanpa batas. */
  batasHari: number;
  harga: number;
  lencana: string;
  /** URL foto sampul. Kosong: ilustrasi brand. */
  foto: string;
  /** Posisi ilustrasi/foto (CSS background-position / object-position). */
  fotoPosisi: string;
  sorotan: string[];
  intro: string;
  itinerary: Hari[];
  termasuk: string[];
  tidakTermasuk: string[];
  /** Hal yang perlu diketahui tamu sebelum memesan, satu butir per baris. */
  catatan: string[];
  aktif: boolean;
  urutan: number;
};

export type StatusKeberangkatan = "buka" | "tutup" | "batal" | "selesai";

/** Satu jadwal keberangkatan open trip. `terisi` dan `ditahan` dihitung dari pesanan. */
export type Keberangkatan = {
  id: string;
  tripId: string;
  mulai: string;
  selesai: string;
  kuota: number;
  /** Harga khusus jadwal ini; null = harga dasar trip. */
  harga: number | null;
  status: StatusKeberangkatan;
  /** Ditandai tim pasti berangkat walau peserta minimal belum terkumpul. */
  pasti: boolean;
  catatan: string;
  /** Peserta yang sudah membayar DP/lunas. */
  terisi: number;
  /** Peserta dari pesanan yang belum membayar DP. */
  ditahan: number;
  sisa: number;
};

/** Paket private trip (contoh harga, dijual per rombongan). */
export type PaketPrivate = {
  id: string;
  nama: string;
  untuk: string;
  durasi: string;
  teks: string;
  poin: string[];
  hargaDari: number;
  satuan: string;
  aktif: boolean;
  urutan: number;
};

/** Baris tabel harga private trip per orang menurut jumlah peserta. null = tanya admin. */
export type TarifPrivate = { id: string; label: string; minPax: number; maxPax: number | null; harga: number | null; urutan: number };

export type JenisPesanan = "open" | "private";
export type StatusPesanan = "baru" | "penawaran" | "menunggu_dp" | "dp" | "lunas" | "selesai" | "batal";
export type SumberPesanan = "website" | "whatsapp" | "instagram" | "tiktok" | "facebook" | "referensi" | "agen" | "lainnya";

export type Pesanan = {
  id: string;
  kode: string;
  jenis: JenisPesanan;
  tripId: string | null;
  keberangkatanId: string | null;
  paketId: string | null;
  /** Nama trip/paket saat dipesan (tetap terbaca bila trip diubah). */
  judul: string;
  mulai: string | null;
  selesai: string | null;
  pax: number;
  nama: string;
  telepon: string;
  email: string;
  asal: string;
  /** Catatan dari tamu. */
  catatan: string;
  /** Catatan tim, tidak terlihat tamu. */
  catatanInternal: string;
  status: StatusPesanan;
  hargaPerOrang: number | null;
  total: number | null;
  dpPersen: number;
  sumber: SumberPesanan;
  contoh: boolean;
  dibuat: string;
  diubah: string;
  /** Jumlah pembayaran bersih (refund dikurangkan). */
  dibayar: number;
};

export type JenisBayar = "dp" | "pelunasan" | "lainnya" | "refund";
export type Pembayaran = { id: string; pesananId: string; tanggal: string; jumlah: number; jenis: JenisBayar; metode: string; catatan: string; oleh: string; dibuat: string };

export type Peserta = { id: string; pesananId: string; nama: string; telepon: string; identitas: string; lahir: string | null; kelamin: "" | "L" | "P"; catatan: string; urutan: number };

export type KategoriBiaya = "kapal" | "bbm" | "homestay" | "makan" | "pemandu" | "tiket" | "pin" | "transport" | "perlengkapan" | "pemasaran" | "lainnya";
export type Pengeluaran = { id: string; keberangkatanId: string | null; pesananId: string | null; tanggal: string; kategori: KategoriBiaya; jumlah: number; catatan: string; oleh: string; dibuat: string };

export type Riwayat = { id: number; pesananId: string; waktu: string; oleh: string; isi: string };

export type Faq = { grup: "Umum" | "Pemesanan" | "Selama trip"; t: string; j: string };
export type Rekening = { bank: string; nomor: string; nama: string };

/** Pengaturan situs dan bisnis yang diubah dari dashboard → Website / Pengaturan. */
export type Pengaturan = {
  waNomor: string;
  waTampil: string;
  email: string;
  instagram: string;
  tiktok: string;
  facebook: string;
  youtube: string;
  alamat: string;
  area: string;
  jam: string;
  dpPersen: number;
  pelunasanHari: number;
  rekening: Rekening[];
  kebijakanBatal: string;
  /** Aturan ganti jadwal, tampil di halaman Kebijakan Refund & Reschedule. */
  kebijakanReschedule: string;
  /** Tampilkan pita "pratinjau" dan label "Ganti dengan foto asli". */
  demo: boolean;
  heroJudul: string;
  heroLead: string;
  tentang: string;
  faq: Faq[];
  emailNotif: string;
};

/** Pengaturan yang aman dikirim ke browser pengunjung. */
export type Situs = Omit<Pengaturan, "emailNotif"> & { nama: string; tagline: string; pendukung: string; url: string };
