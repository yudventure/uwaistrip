import { durasiPanjang, rentangTanggal, rupiah, tambahHari, tanggalPanjang, waLink } from "@/lib/format";
import type { Pengaturan, Pesanan, Trip } from "@/lib/tipe";
import { nominalDp, sisaTagihan } from "./status";

/** Templat pesan WhatsApp dari dashboard ke tamu. Admin bisa mengedit sebelum mengirim di WhatsApp. */
export type Templat = { id: string; label: string; teks: string };

const tgl = (p: Pesanan) => (p.mulai && p.selesai ? rentangTanggal(p.mulai, p.selesai) : "tanggal menyusul");
const rekening = (s: Pengaturan) =>
  s.rekening?.length ? s.rekening.map((r) => `• ${r.bank} ${r.nomor} a.n. ${r.nama}`).join("\n") : "• (nomor rekening dikirim terpisah)";
const sapa = (p: Pesanan) => `Halo Kak ${p.nama.replace(/^Contoh – /, "").split(" ")[0]},`;

export function templatWa(p: Pesanan, s: Pengaturan, trip?: Trip): Templat[] {
  const dp = nominalDp(p);
  const sisa = sisaTagihan(p);
  const batas = p.mulai ? tanggalPanjang(tambahHari(p.mulai, -s.pelunasanHari)) : "";
  const t: Templat[] = [];
  if (p.jenis === "open") {
    t.push({
      id: "rincian",
      label: "Rincian & rekening",
      teks: [
        sapa(p),
        `terima kasih sudah memesan *${p.judul}* bersama Uwais Raja Ampat Trip.`,
        "",
        `Kode pesanan: *${p.kode}*`,
        `Tanggal: ${tgl(p)}${trip ? ` (${durasiPanjang(trip.hari, trip.malam)})` : ""}`,
        `Peserta: ${p.pax} orang`,
        p.hargaPerOrang != null ? `Harga: ${rupiah(p.hargaPerOrang)}/orang` : "",
        p.total != null ? `Total: *${rupiah(p.total)}*` : "",
        dp != null ? `Uang muka ${p.dpPersen}%: *${rupiah(dp)}*` : "",
        "",
        "Pembayaran ke:",
        rekening(s),
        "",
        `Kursi aman setelah uang muka kami terima. Pelunasan paling lambat ${batas || `${s.pelunasanHari} hari sebelum berangkat`}.`,
        "Mohon kirim bukti transfer dan nama lengkap semua peserta (sesuai KTP) di chat ini ya. Terima kasih 🙏",
      ]
        .filter((x) => x !== "")
        .join("\n"),
    });
  } else {
    t.push({
      id: "penawaran",
      label: "Penawaran private trip",
      teks: [
        sapa(p),
        `terima kasih sudah merencanakan private trip Raja Ampat bersama Uwais. Berikut penawaran kami:`,
        "",
        `Kode: *${p.kode}*`,
        `Paket: ${p.judul || "Private trip"}`,
        `Tanggal: ${tgl(p)}`,
        `Peserta: ${p.pax} orang`,
        p.hargaPerOrang != null ? `Harga: ${rupiah(p.hargaPerOrang)}/orang` : "",
        p.total != null ? `Total: *${rupiah(p.total)}*` : "Total: (diisi setelah rute final)",
        dp != null ? `Uang muka ${p.dpPersen}%: *${rupiah(dp)}*` : "",
        "",
        "Sudah termasuk kapal khusus rombongan, homestay, makan 3x sehari, pemandu lokal, dan alat snorkeling. Rute bisa kami sesuaikan.",
        "",
        "Bila cocok, uang muka bisa ditransfer ke:",
        rekening(s),
      ]
        .filter((x) => x !== "")
        .join("\n"),
    });
  }
  if (sisa != null && sisa > 0 && p.dibayar > 0)
    t.push({
      id: "pelunasan",
      label: "Pengingat pelunasan",
      teks: [
        sapa(p),
        `mengingatkan pelunasan trip *${p.judul}* (${tgl(p)}), kode *${p.kode}*.`,
        "",
        `Sudah dibayar: ${rupiah(p.dibayar)}`,
        `Sisa pelunasan: *${rupiah(sisa)}*${batas ? `, paling lambat ${batas}` : ""}.`,
        "",
        "Pembayaran ke:",
        rekening(s),
        "",
        "Terima kasih, sampai jumpa di Raja Ampat!",
      ].join("\n"),
    });
  if (p.dibayar > 0)
    t.push({
      id: "terima",
      label: "Konfirmasi pembayaran",
      teks: [
        sapa(p),
        `pembayaran Kakak sudah kami terima. Total dibayar ${rupiah(p.dibayar)}${sisa ? `, sisa ${rupiah(sisa)}` : " (lunas)"}.`,
        `Kursi untuk ${p.pax} orang di *${p.judul}* (${tgl(p)}) sudah aman. Kode pesanan: *${p.kode}*.`,
      ].join("\n"),
    });
  t.push({
    id: "berangkat",
    label: "Info keberangkatan",
    teks: [
      sapa(p),
      `sebentar lagi berangkat! Info untuk *${p.judul}* (${tgl(p)}):`,
      "",
      `• Titik kumpul: ${trip?.titikKumpul || "Sorong"} (jam & lokasi jemput kami kabari H-1)`,
      "• Bawa: baju renang, baju ganti cepat kering, topi, sunscreen ramah terumbu, obat pribadi, power bank, uang tunai",
      "• Kartu jasa lingkungan (PIN) Raja Ampat dibayar di lokasi bila belum termasuk",
      "",
      "Sampai jumpa di Raja Ampat! 🌊",
    ].join("\n"),
  });
  return t;
}

export const linkWa = (nomor: string, teks: string) => (nomor ? waLink(nomor, teks) : "");
