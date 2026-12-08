"use client";

import { useMemo, useState } from "react";

import { durasiPendek, hariIniWit, kunciBulan, labelBulan, rentangTanggal, rupiah } from "@/lib/format";
import { bolehProduk, lihatRupiah } from "@/lib/peran";
import type { Keberangkatan } from "@/lib/tipe";
import { useData } from "../data";
import { FormJadwal, LABEL_STATUS_JADWAL, NADA_JADWAL } from "../laci-jadwal";
import { BilahKursi, Kartu, KepalaLayar, Kosong, masukan, Pil, Tab, Tombol } from "../ui";

export default function Jadwal() {
  const { jadwal, trip, trip1, bukaJadwal, akun, pesertaDari, pesananJadwal } = useData();
  const [waktu, setWaktu] = useState<"datang" | "lewat">("datang");
  const [idTrip, setIdTrip] = useState("");
  const [form, setForm] = useState<Partial<Keberangkatan> | null>(null);
  const hari = hariIniWit();
  const rp = lihatRupiah(akun.peran);

  const kelompok = useMemo(() => {
    const d = jadwal
      .filter((j) => (waktu === "datang" ? j.selesai >= hari : j.selesai < hari))
      .filter((j) => !idTrip || j.tripId === idTrip)
      .sort((a, b) => (waktu === "datang" ? a.mulai.localeCompare(b.mulai) : b.mulai.localeCompare(a.mulai)));
    const m = new Map<string, Keberangkatan[]>();
    for (const j of d) m.set(kunciBulan(j.mulai), [...(m.get(kunciBulan(j.mulai)) ?? []), j]);
    return [...m.entries()];
  }, [jadwal, waktu, idTrip, hari]);

  return (
    <div>
      <KepalaLayar
        judul="Jadwal & manifest"
        ket="Setiap keberangkatan open trip: kursi terisi (sudah DP), yang menunggu DP, daftar peserta, dan laba rugi per jadwal."
        aksi={bolehProduk(akun.peran) && trip.length > 0 ? <Tombol onClick={() => setForm({})}>Tambah jadwal</Tombol> : undefined}
      />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Tab
          label="Waktu"
          nilai={waktu}
          ubah={setWaktu}
          pilihan={[
            { id: "datang", label: "Akan datang" },
            { id: "lewat", label: "Sudah lewat" },
          ]}
        />
        <select className={`${masukan} w-auto min-w-56`} value={idTrip} onChange={(e) => setIdTrip(e.target.value)} aria-label="Saring trip">
          <option value="">Semua trip</option>
          {trip.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nama}
            </option>
          ))}
        </select>
        <span className="flex items-center gap-3 text-xs text-redup">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-navy-700" /> sudah DP
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-emas-300" /> menunggu DP
          </span>
        </span>
      </div>
      {kelompok.length === 0 ? (
        <Kosong judul={waktu === "datang" ? "Belum ada jadwal mendatang" : "Belum ada jadwal yang lewat"} isi={trip.length === 0 ? "Tambahkan produk open trip dulu di menu Produk open trip." : undefined} />
      ) : (
        <div className="grid gap-6">
          {kelompok.map(([bulan, daftar]) => (
            <Kartu key={bulan} judul={labelBulan(bulan)} ket={`${daftar.length} keberangkatan · ${daftar.reduce((s, j) => s + j.terisi, 0)} peserta terkonfirmasi`}>
              <ul className="grid gap-2">
                {daftar.map((j) => {
                  const t = trip1(j.tripId);
                  const nama = pesananJadwal(j.id)
                    .filter((p) => p.status !== "batal")
                    .reduce((s, p) => s + pesertaDari(p.id).length, 0);
                  return (
                    <li key={j.id}>
                      <button onClick={() => bukaJadwal(j.id)} className="grid w-full gap-3 rounded-2xl px-4 py-3 text-left ring-1 ring-panel-garis transition hover:bg-panel-latar md:grid-cols-[9rem_minmax(0,1fr)_12rem_7rem] md:items-center">
                        <span className="text-sm font-bold">{rentangTanggal(j.mulai, j.selesai)}</span>
                        <span className="min-w-0">
                          <span className="block truncate font-bold">{t?.nama ?? "Trip"}</span>
                          <span className="block text-xs text-redup">
                            {t ? durasiPendek(t.hari, t.malam) : ""} · {nama} nama peserta tercatat{j.catatan ? ` · ${j.catatan}` : ""}
                          </span>
                        </span>
                        <span className="grid gap-1.5">
                          <span className="flex justify-between text-xs">
                            <b className="angka">
                              {j.terisi}/{j.kuota} kursi
                            </b>
                            {j.ditahan > 0 && <span className="text-emas-700">+{j.ditahan} tunggu DP</span>}
                          </span>
                          <BilahKursi terisi={j.terisi} ditahan={j.ditahan} kuota={j.kuota} />
                        </span>
                        <span className="flex items-center justify-between gap-2 md:flex-col md:items-end">
                          <Pil nada={j.status === "buka" && j.sisa === 0 ? "biru" : NADA_JADWAL[j.status]}>{j.status === "buka" && j.sisa === 0 ? "Penuh" : LABEL_STATUS_JADWAL[j.status]}</Pil>
                          {rp && <span className="angka text-xs text-redup">{rupiah(j.harga ?? t?.harga ?? 0)}</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Kartu>
          ))}
        </div>
      )}
      <FormJadwal awal={form} buka={form !== null} tutup={() => setForm(null)} />
    </div>
  );
}
