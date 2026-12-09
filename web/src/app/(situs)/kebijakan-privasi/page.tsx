import type { Metadata } from "next";

import { BagianKebijakan, HalamanKebijakan } from "@/components/situs/halaman-kebijakan";
import { muatSitus } from "@/components/situs/muat";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: "Data apa yang diterima Uwais Raja Ampat Trip saat kamu memesan trip, untuk apa dipakai, dan cara meminta data diubah atau dihapus.",
};

export default async function HalamanPrivasi() {
  const s = await muatSitus();
  return (
    <HalamanKebijakan
      s={s}
      judul="Kebijakan Privasi"
      lead="Data apa yang kami terima saat kamu memesan trip, untuk apa dipakai, dan bagaimana kamu bisa memintanya diubah atau dihapus."
      pesanWa="Halo Uwais, saya mau tanya soal data pribadi saya."
    >
      <BagianKebijakan judul="Siapa kami">
        <p>{s.nama} mengelola situs ini dan menerima data yang kamu kirim lewat formulir pemesanan, WhatsApp, atau email.</p>
      </BagianKebijakan>

      <BagianKebijakan judul="Data yang kami terima">
        <ul>
          <li>Saat kamu memesan open trip atau mengirim rancangan private trip: nama, nomor WhatsApp, email dan kota asal bila diisi, jumlah peserta, trip dan tanggal yang dipilih, serta catatan yang kamu tulis.</li>
          <li>Menjelang keberangkatan, admin dapat meminta data setiap peserta: nama lengkap, nomor telepon, nomor identitas, tanggal lahir, dan jenis kelamin.</li>
          <li>Catatan pembayaran: jumlah, tanggal, dan cara bayar.</li>
          <li>Isi percakapanmu dengan admin lewat WhatsApp atau email.</li>
        </ul>
      </BagianKebijakan>

      <BagianKebijakan judul="Yang tidak kami kumpulkan">
        <ul>
          <li>Situs ini tidak memasang pelacak iklan atau analitik pihak ketiga.</li>
          <li>Daftar Favorit hanya disimpan di perangkatmu, tidak dikirim ke server kami.</li>
          <li>Satu-satunya cookie di situs ini adalah cookie masuk untuk tim operator.</li>
        </ul>
        <p>Seperti situs lain, penyedia hosting kami mencatat log teknis standar, misalnya alamat IP dan waktu akses, untuk keamanan server.</p>
      </BagianKebijakan>

      <BagianKebijakan judul="Untuk apa data dipakai">
        <ul>
          <li>Mencatat dan mengonfirmasi pesananmu.</li>
          <li>Menghubungimu soal pesanan, pembayaran, dan persiapan berangkat.</li>
          <li>Menyiapkan perjalanan: penginapan, kapal, perlengkapan, dan izin masuk kawasan.</li>
          <li>Mencatat pembayaran dan membuat tagihan.</li>
        </ul>
        <p>Kami tidak menjual atau menyewakan datamu kepada pihak mana pun.</p>
      </BagianKebijakan>

      <BagianKebijakan judul="Dengan siapa data dibagikan">
        <ul>
          <li>Mitra yang menjalankan trip, seperti homestay, kapal, dan pemandu, sebatas yang diperlukan. Contohnya nama dan jumlah peserta.</li>
          <li>Penyedia layanan yang kami pakai: hosting situs, WhatsApp, dan email. Pesan lewat WhatsApp juga tunduk pada kebijakan privasi WhatsApp.</li>
          <li>Pihak berwenang, bila diwajibkan oleh hukum.</li>
        </ul>
      </BagianKebijakan>

      <BagianKebijakan judul="Penyimpanan dan keamanan">
        <p>Data pesanan disimpan di database pada server hosting kami dan hanya bisa dibuka anggota tim yang punya akun. Kami menyimpannya selama masih diperlukan untuk melayani pesanan dan pencatatan keuangan.</p>
      </BagianKebijakan>

      <BagianKebijakan judul="Hak kamu">
        <p>Kamu bisa meminta salinan data, perbaikan data yang keliru, atau penghapusan data. Kirim permintaan lewat kontak di bawah. Data yang wajib kami simpan untuk pencatatan keuangan tetap disimpan selama diwajibkan.</p>
      </BagianKebijakan>

      <BagianKebijakan judul="Perubahan kebijakan">
        <p>Halaman ini diperbarui bila cara kami mengelola data berubah. Terakhir diperbarui 9 Desember 2026.</p>
      </BagianKebijakan>
    </HalamanKebijakan>
  );
}
