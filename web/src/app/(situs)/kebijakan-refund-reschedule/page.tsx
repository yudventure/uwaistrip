import type { Metadata } from "next";

import { BagianKebijakan, HalamanKebijakan, Paragraf } from "@/components/situs/halaman-kebijakan";
import { muatSitus } from "@/components/situs/muat";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kebijakan Refund & Reschedule",
  description: "Aturan uang muka, pembatalan, pengembalian dana, dan ganti jadwal trip Raja Ampat di Uwais Raja Ampat Trip.",
};

export default async function HalamanRefund() {
  const s = await muatSitus();
  const tanyaAdmin = "Rinciannya dikirim admin bersama konfirmasi pesananmu.";
  return (
    <HalamanKebijakan
      s={s}
      judul="Kebijakan Refund & Reschedule"
      lead="Aturan uang muka, pembatalan, pengembalian dana, dan ganti jadwal. Baca sebelum membayar uang muka."
      pesanWa="Halo Uwais, saya mau tanya soal pembatalan atau ganti jadwal."
    >
      <BagianKebijakan judul="Uang muka dan pelunasan">
        <p>
          Kursi atau tanggalmu terkunci setelah uang muka {s.dpPersen}% dari total diterima. Pelunasan paling lambat {s.pelunasanHari} hari sebelum berangkat.
        </p>
      </BagianKebijakan>

      <BagianKebijakan judul="Pembatalan dan refund">{s.kebijakanBatal ? <Paragraf teks={s.kebijakanBatal} /> : <p>{tanyaAdmin}</p>}</BagianKebijakan>

      <BagianKebijakan judul="Ganti jadwal (reschedule)">{s.kebijakanReschedule ? <Paragraf teks={s.kebijakanReschedule} /> : <p>{tanyaAdmin}</p>}</BagianKebijakan>

      <BagianKebijakan judul="Cuaca dan keselamatan">
        <p>Bila laut terlalu berombak, kami memindahkan rute ke sisi yang lebih tenang atau menggeser urutan kunjungan. Keselamatan peserta selalu didahulukan.</p>
      </BagianKebijakan>

      <BagianKebijakan judul="Cara mengajukan">
        <p>Kirim permintaan pembatalan atau ganti jadwal lewat WhatsApp atau email. Sebutkan kode pesanan dan nama pemesan. Admin membalas secara tertulis dengan rincian yang berlaku untuk pesananmu.</p>
      </BagianKebijakan>
    </HalamanKebijakan>
  );
}
