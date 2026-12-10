import { headers } from "next/headers";

import { databaseSiap, kueri } from "@/lib/server/db";
import { kabariPesananBaru } from "@/lib/server/email";
import { bacaPengaturan } from "@/lib/server/pengaturan";
import { buatPesanan, GalatBisnis } from "@/lib/server/pesanan";
import { badan, bulat, gagal, ok, tanggalSah, teks } from "@/lib/server/rute";
import type { SumberPesanan } from "@/lib/tipe";

export const dynamic = "force-dynamic";

/** Sumber yang boleh dikirim pengunjung (dari tautan bio media sosial, mis. /ig). Lainnya: "website". */
const SUMBER_PUBLIK: SumberPesanan[] = ["website", "instagram", "tiktok", "facebook", "whatsapp"];

/** Pembatas sederhana per alamat IP: 8 kiriman per jam. */
const jejak = new Map<string, number[]>();
function terlaluSering(ip: string) {
  const kini = Date.now();
  const d = (jejak.get(ip) ?? []).filter((t) => kini - t < 3600e3);
  d.push(kini);
  jejak.set(ip, d);
  if (jejak.size > 5000) jejak.clear();
  return d.length > 8;
}

/**
 * Pesanan open trip atau permintaan private trip dari website.
 * Disimpan ke database bila tersedia; pengunjung tetap diarahkan ke WhatsApp
 * dengan pesan berisi kode pesanan. Tanpa database (atau saat situs masih
 * memakai jadwal contoh) jawabannya `tersimpan: false` dan alur WhatsApp jalan.
 */
export async function POST(req: Request) {
  const o = await badan(req);
  if (teks(o.situs_web)) return ok({ tersimpan: false, kode: null }); // jebakan bot
  const nama = teks(o.nama, 120);
  const telepon = teks(o.telepon, 40);
  const pax = bulat(o.pax, 0, 60);
  if (!nama) return gagal("Isi nama lengkap.");
  if (telepon.replace(/\D/g, "").length < 8) return gagal("Isi nomor WhatsApp yang bisa dihubungi.");
  if (!pax) return gagal("Isi jumlah peserta.");
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (terlaluSering(ip)) return gagal("Terlalu banyak kiriman. Silakan lanjut lewat WhatsApp.", 429);
  if (!databaseSiap()) return ok({ tersimpan: false, kode: null });

  const jenis = o.jenis === "private" ? "private" : "open";
  const keberangkatanId = teks(o.keberangkatanId, 24);
  if (jenis === "open" && !keberangkatanId) return ok({ tersimpan: false, kode: null });

  const set = await bacaPengaturan();
  try {
    /* Situs memakai katalog contoh selama database belum berisi trip: jadwal
       yang dipilih tamu tidak ada di database, jadi lanjut lewat WhatsApp saja.
       Jadwal contoh yang sudah dimasukkan ke database (lalu diedit) tetap tersimpan. */
    if (jenis === "open") {
      const [k] = await kueri<{ id: string }>("SELECT id FROM keberangkatan WHERE id = ?", [keberangkatanId]);
      if (!k) return ok({ tersimpan: false, kode: null });
    }
    let judul = "";
    let paketId: string | null = null;
    if (jenis === "private") {
      const id = teks(o.paketId, 24);
      if (id) {
        const [p] = await kueri<{ id: string; nama: string }>("SELECT id, nama FROM paket_private WHERE id = ?", [id]);
        if (p) {
          paketId = p.id;
          judul = p.nama;
        }
      }
      judul ||= teks(o.paketNama, 160) || "Private trip";
    }
    const rincian = [
      jenis === "private" && teks(o.durasi, 60) ? `Durasi: ${teks(o.durasi, 60)}` : "",
      jenis === "private" && teks(o.tanggalBebas, 120) ? `Tanggal: ${teks(o.tanggalBebas, 120)}` : "",
      jenis === "private" && teks(o.minat, 400) ? `Minat: ${teks(o.minat, 400)}` : "",
      jenis === "private" && teks(o.anggaran, 80) ? `Anggaran: ${teks(o.anggaran, 80)}` : "",
      teks(o.catatan, 2000),
    ].filter(Boolean);
    const p = await buatPesanan(
      {
        jenis,
        tripId: null,
        keberangkatanId: jenis === "open" ? keberangkatanId : null,
        paketId,
        judul,
        mulai: jenis === "private" && tanggalSah(o.mulai) ? o.mulai : null,
        selesai: jenis === "private" && tanggalSah(o.selesai) ? o.selesai : null,
        pax,
        nama,
        telepon,
        email: teks(o.email, 160),
        asal: teks(o.asal, 120),
        catatan: rincian.join("\n"),
        catatanInternal: "",
        status: "baru",
        hargaPerOrang: null,
        total: null,
        dpPersen: set.dpPersen,
        sumber: SUMBER_PUBLIK.includes(o.sumber as SumberPesanan) ? (o.sumber as SumberPesanan) : "website",
      },
      "Website",
      { periksaSisaPublik: jenis === "open" },
    );
    void kabariPesananBaru(p);
    return ok({ tersimpan: true, kode: p.kode, total: p.total });
  } catch (e) {
    if (e instanceof GalatBisnis) return gagal(e.message, e.status);
    console.error("[publik/pesan]", e);
    /* Database bermasalah: jangan halangi tamu, lanjutkan lewat WhatsApp. */
    return ok({ tersimpan: false, kode: null });
  }
}
