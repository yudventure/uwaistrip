"use client";

import { useEffect, useState } from "react";

import { hariIniWit, rentangTanggal, rupiah } from "@/lib/format";
import type { SumberPesanan } from "@/lib/tipe";
import { api, pesanGalat } from "./api";
import { useData } from "./data";
import { LABEL_SUMBER } from "./laci-pesanan";
import { Bidang, KolomRupiah, masukan, Modal, Tab, Tombol, useToast } from "./ui";

/** Mencatat pesanan yang masuk lewat WhatsApp, Instagram, telepon, atau agen. */
export default function FormPesanan() {
  const { formPesanan, bukaFormPesanan, jadwal, trip1, paket, pengaturan, muat, bukaPesanan } = useData();
  const toast = useToast();
  const kosong = {
    jenis: "open" as "open" | "private",
    keberangkatanId: "",
    paketId: "",
    judul: "",
    mulai: "",
    selesai: "",
    pax: 1,
    nama: "",
    telepon: "",
    email: "",
    asal: "",
    catatan: "",
    sumber: "whatsapp" as SumberPesanan,
    hargaPerOrang: null as number | null,
    total: null as number | null,
  };
  const [f, setF] = useState(kosong);
  const [kirim, setKirim] = useState(false);
  useEffect(() => {
    if (formPesanan) setF({ ...kosong, jenis: formPesanan.jenis ?? "open", keberangkatanId: formPesanan.keberangkatanId ?? "", paketId: formPesanan.paketId ?? "" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formPesanan]);
  if (!formPesanan) return null;
  const tutup = () => bukaFormPesanan(null);
  const hari = hariIniWit();
  const pilihanJadwal = jadwal.filter((j) => j.selesai >= hari && j.status === "buka").sort((a, b) => a.mulai.localeCompare(b.mulai));
  const j = jadwal.find((x) => x.id === f.keberangkatanId);
  const t = trip1(j?.tripId);
  const hargaJ = j ? j.harga ?? t?.harga ?? 0 : null;

  async function simpan() {
    setKirim(true);
    try {
      const body =
        f.jenis === "open"
          ? { jenis: "open", keberangkatanId: f.keberangkatanId, pax: f.pax, nama: f.nama, telepon: f.telepon, email: f.email, asal: f.asal, catatan: f.catatan, sumber: f.sumber, status: "baru", ...(f.hargaPerOrang != null ? { hargaPerOrang: f.hargaPerOrang } : {}) }
          : {
              jenis: "private",
              paketId: f.paketId || null,
              judul: f.judul || paket.find((x) => x.id === f.paketId)?.nama || "Private trip",
              mulai: f.mulai || null,
              selesai: f.selesai || null,
              pax: f.pax,
              nama: f.nama,
              telepon: f.telepon,
              email: f.email,
              asal: f.asal,
              catatan: f.catatan,
              sumber: f.sumber,
              status: f.total != null ? "penawaran" : "baru",
              hargaPerOrang: f.hargaPerOrang,
              total: f.total ?? (f.hargaPerOrang != null ? f.hargaPerOrang * f.pax : null),
            };
      const r = await api<{ pesanan: { id: string; kode: string } }>("/api/pesanan", { body });
      toast(`Pesanan ${r.pesanan.kode} dicatat.`);
      tutup();
      await muat();
      bukaPesanan(r.pesanan.id);
    } catch (e) {
      toast(pesanGalat(e), "galat");
    } finally {
      setKirim(false);
    }
  }

  return (
    <Modal
      buka
      tutup={tutup}
      judul="Catat pesanan"
      lebar="max-w-2xl"
      kaki={
        <>
          <Tombol varian="garis" onClick={tutup}>
            Batal
          </Tombol>
          <Tombol onClick={simpan} disabled={kirim || !f.nama || (f.jenis === "open" && !f.keberangkatanId)}>
            {kirim ? "Menyimpan…" : "Simpan pesanan"}
          </Tombol>
        </>
      }
    >
      <div className="grid gap-4">
        <Tab
          label="Jenis pesanan"
          nilai={f.jenis}
          ubah={(v) => setF({ ...f, jenis: v })}
          pilihan={[
            { id: "open", label: "Open trip" },
            { id: "private", label: "Private trip" },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          {f.jenis === "open" ? (
            <Bidang label="Jadwal keberangkatan" className="sm:col-span-2" ket={j ? `Sisa ${j.sisa} dari ${j.kuota} kursi · ${rupiah(hargaJ)}/orang` : "Hanya jadwal berstatus Buka yang tampil."}>
              <select className={masukan} value={f.keberangkatanId} onChange={(e) => setF({ ...f, keberangkatanId: e.target.value })}>
                <option value="">— Pilih jadwal —</option>
                {pilihanJadwal.map((x) => (
                  <option key={x.id} value={x.id}>
                    {trip1(x.tripId)?.nama ?? "Trip"} · {rentangTanggal(x.mulai, x.selesai)} · sisa {x.sisa}
                  </option>
                ))}
              </select>
            </Bidang>
          ) : (
            <>
              <Bidang label="Paket" className="sm:col-span-2">
                <select className={masukan} value={f.paketId} onChange={(e) => setF({ ...f, paketId: e.target.value, judul: paket.find((x) => x.id === e.target.value)?.nama ?? f.judul })}>
                  <option value="">— Rute khusus —</option>
                  {paket.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.nama}
                    </option>
                  ))}
                </select>
              </Bidang>
              <Bidang label="Judul trip" className="sm:col-span-2">
                <input className={masukan} value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} placeholder="Mis. Private Trip Keluarga 4H3M" />
              </Bidang>
              <Bidang label="Berangkat">
                <input type="date" className={masukan} value={f.mulai} onChange={(e) => setF({ ...f, mulai: e.target.value })} />
              </Bidang>
              <Bidang label="Pulang">
                <input type="date" className={masukan} value={f.selesai} onChange={(e) => setF({ ...f, selesai: e.target.value })} />
              </Bidang>
            </>
          )}
          <Bidang label="Nama pemesan">
            <input className={masukan} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} />
          </Bidang>
          <Bidang label="WhatsApp">
            <input className={masukan} inputMode="tel" placeholder="0812…" value={f.telepon} onChange={(e) => setF({ ...f, telepon: e.target.value })} />
          </Bidang>
          <Bidang label="Jumlah peserta">
            <input type="number" min={1} className={masukan} value={f.pax} onChange={(e) => setF({ ...f, pax: Math.max(1, Number(e.target.value) || 1) })} />
          </Bidang>
          <Bidang label="Sumber">
            <select className={masukan} value={f.sumber} onChange={(e) => setF({ ...f, sumber: e.target.value as SumberPesanan })}>
              {Object.entries(LABEL_SUMBER).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Bidang>
          <Bidang label="Harga per orang" ket={f.jenis === "open" ? "Kosongkan untuk memakai harga jadwal." : "Boleh dikosongkan dulu sampai penawaran siap."}>
            <KolomRupiah nilai={f.hargaPerOrang} kosongBoleh ubah={(n) => setF({ ...f, hargaPerOrang: n })} placeholder={hargaJ ? new Intl.NumberFormat("id-ID").format(hargaJ) : ""} />
          </Bidang>
          {f.jenis === "private" && (
            <Bidang label="Total penawaran" ket="Terisi = status Penawaran dikirim.">
              <KolomRupiah nilai={f.total} kosongBoleh ubah={(n) => setF({ ...f, total: n })} />
            </Bidang>
          )}
          <Bidang label="Email (opsional)">
            <input className={masukan} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          </Bidang>
          <Bidang label="Kota asal (opsional)">
            <input className={masukan} value={f.asal} onChange={(e) => setF({ ...f, asal: e.target.value })} />
          </Bidang>
          <Bidang label="Catatan" className="sm:col-span-2">
            <textarea className={`${masukan} min-h-20`} value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} />
          </Bidang>
        </div>
        <p className="text-xs text-redup">DP bawaan {pengaturan.dpPersen ?? 30}%. Kursi open trip baru terkunci setelah DP dicatat.</p>
      </div>
    </Modal>
  );
}
