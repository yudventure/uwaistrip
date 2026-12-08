"use client";

import { useMemo, useState } from "react";

import { LABEL_JENIS, LABEL_STATUS, nomorWa, rentangTanggal, rupiah, tanggal } from "@/lib/format";
import { bolehCatat } from "@/lib/peran";
import type { JenisPesanan, Pesanan, StatusPesanan } from "@/lib/tipe";
import { unduhCsv } from "../csv";
import { useData } from "../data";
import { LABEL_SUMBER } from "../laci-pesanan";
import { aktif, NADA_STATUS, perluTindakan, sisaTagihan } from "../status";
import { Kartu, KepalaLayar, Kosong, masukan, Pil, Tab, Tombol } from "../ui";

type Saring = "aktif" | StatusPesanan | "semua";

export function cocokCari(p: Pesanan, q: string) {
  if (!q.trim()) return true;
  const s = q.toLowerCase().trim();
  const d = s.replace(/\D/g, "");
  return p.nama.toLowerCase().includes(s) || p.kode.toLowerCase().includes(s) || p.judul.toLowerCase().includes(s) || (d.length >= 4 && nomorWa(p.telepon).includes(nomorWa(d)));
}

export default function DaftarPesanan() {
  const { pesanan, trip, akun, bukaPesanan, bukaFormPesanan, cari, setCari, pengaturan, db } = useData();
  const [saring, setSaring] = useState<Saring>("aktif");
  const [jenis, setJenis] = useState<"semua" | JenisPesanan>("semua");
  const [idTrip, setIdTrip] = useState("");
  const [urut, setUrut] = useState<"masuk" | "berangkat">("masuk");

  const daftar = useMemo(
    () =>
      pesanan
        .filter((p) => (saring === "semua" ? true : saring === "aktif" ? aktif(p) : p.status === saring))
        .filter((p) => jenis === "semua" || p.jenis === jenis)
        .filter((p) => !idTrip || p.tripId === idTrip)
        .filter((p) => cocokCari(p, cari))
        .sort((a, b) => (urut === "masuk" ? b.dibuat.localeCompare(a.dibuat) : (a.mulai ?? "9999").localeCompare(b.mulai ?? "9999"))),
    [pesanan, saring, jenis, idTrip, cari, urut],
  );
  const hitung = (s: Saring) => pesanan.filter((p) => (s === "aktif" ? aktif(p) : s === "semua" ? true : p.status === s)).length;

  function ekspor() {
    unduhCsv(
      `pesanan-uwais-${new Date().toISOString().slice(0, 10)}`,
      ["Kode", "Jenis", "Status", "Nama", "Telepon", "Email", "Asal", "Trip/paket", "Berangkat", "Pulang", "Peserta", "Harga/orang", "Total", "Dibayar", "Sisa", "Sumber", "Masuk"],
      daftar.map((p) => [p.kode, LABEL_JENIS[p.jenis], LABEL_STATUS[p.status], p.nama, p.telepon, p.email, p.asal, p.judul, p.mulai, p.selesai, p.pax, p.hargaPerOrang, p.total, p.dibayar, sisaTagihan(p), LABEL_SUMBER[p.sumber], p.dibuat]),
    );
  }

  return (
    <div>
      <KepalaLayar
        judul="Pesanan"
        ket="Semua pesanan open trip dan private trip. Klik baris untuk status, pembayaran, peserta, dan pesan WhatsApp."
        aksi={
          <>
            <Tombol varian="garis" onClick={ekspor} disabled={!daftar.length}>
              Unduh CSV
            </Tombol>
            {bolehCatat(akun.peran) && db === "ok" && <Tombol onClick={() => bukaFormPesanan({ jenis: "open" })}>Catat pesanan</Tombol>}
          </>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Tab
          label="Saring status"
          nilai={saring}
          ubah={setSaring}
          pilihan={(["aktif", "baru", "menunggu_dp", "penawaran", "dp", "lunas", "selesai", "batal", "semua"] as Saring[]).map((s) => ({
            id: s,
            label: (
              <>
                {s === "aktif" ? "Aktif" : s === "semua" ? "Semua" : LABEL_STATUS[s]} <span className="angka opacity-60">{hitung(s)}</span>
              </>
            ),
          }))}
        />
      </div>
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input className={masukan} placeholder="Cari nama, kode, telepon, trip" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari pesanan" />
        <select className={masukan} value={jenis} onChange={(e) => setJenis(e.target.value as typeof jenis)} aria-label="Jenis">
          <option value="semua">Open & private</option>
          <option value="open">Open trip</option>
          <option value="private">Private trip</option>
        </select>
        <select className={masukan} value={idTrip} onChange={(e) => setIdTrip(e.target.value)} aria-label="Trip">
          <option value="">Semua trip</option>
          {trip.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nama}
            </option>
          ))}
        </select>
        <select className={masukan} value={urut} onChange={(e) => setUrut(e.target.value as typeof urut)} aria-label="Urutkan">
          <option value="masuk">Terbaru masuk</option>
          <option value="berangkat">Tanggal berangkat</option>
        </select>
      </div>
      {daftar.length === 0 ? (
        <Kosong judul="Tidak ada pesanan" isi={cari ? "Coba kata kunci lain atau ubah saringan." : "Pesanan dari website dan yang dicatat tim muncul di sini."} />
      ) : (
        <Kartu className="p-0 sm:p-0">
          <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1.4fr)_4rem_8rem_8rem_9rem] gap-4 border-b border-panel-garis px-5 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-redup lg:grid">
            <span>Pemesan</span>
            <span>Trip</span>
            <span>Pax</span>
            <span className="text-right">Total</span>
            <span className="text-right">Sisa</span>
            <span>Status</span>
          </div>
          <ul className="divide-y divide-panel-garis">
            {daftar.map((p) => {
              const t = perluTindakan(p, pengaturan.pelunasanHari ?? 14);
              return (
                <li key={p.id}>
                  <button onClick={() => bukaPesanan(p.id)} className="grid w-full gap-x-4 gap-y-1 px-5 py-3.5 text-left transition hover:bg-panel-latar lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.4fr)_4rem_8rem_8rem_9rem] lg:items-center">
                    <span className="min-w-0">
                      <span className="block truncate font-bold">{p.nama}</span>
                      <span className="block truncate text-xs text-redup">
                        {p.kode} · {LABEL_SUMBER[p.sumber]} · {tanggal(p.dibuat)}
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold">
                        {p.jenis === "private" && <span className="mr-1 text-laguna-600">Private ·</span>}
                        {p.judul || "Private trip"}
                      </span>
                      <span className="block truncate text-xs text-redup">{p.mulai ? rentangTanggal(p.mulai, p.selesai ?? p.mulai) : "Tanggal belum ditentukan"}</span>
                    </span>
                    <span className="angka text-sm">
                      {p.pax}
                      <span className="lg:hidden"> orang</span>
                    </span>
                    <span className="angka text-sm font-bold lg:text-right">{rupiah(p.total)}</span>
                    <span className="angka text-sm lg:text-right">
                      <span className="text-redup lg:hidden">Sisa </span>
                      {rupiah(sisaTagihan(p))}
                    </span>
                    <span className="flex flex-wrap items-center gap-1.5">
                      <Pil nada={NADA_STATUS[p.status]}>{LABEL_STATUS[p.status]}</Pil>
                      {t && <span className="size-2 rounded-full bg-bahaya" title={t.label} aria-label={t.label} />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Kartu>
      )}
    </div>
  );
}
