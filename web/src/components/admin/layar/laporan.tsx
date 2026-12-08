"use client";

import { useMemo, useState } from "react";

import { hariIniWit, kunciBulan, labelBulanPendek, rupiah, rupiahRingkas } from "@/lib/format";
import type { SumberPesanan } from "@/lib/tipe";
import { unduhCsv } from "../csv";
import { useData } from "../data";
import { LABEL_SUMBER } from "../laci-pesanan";
import { Angka, Kartu, KepalaLayar, Kosong, masukan, Tombol } from "../ui";

const BERHASIL = ["dp", "lunas", "selesai"];

export default function Laporan() {
  const { pesanan, bayar, biaya, jadwal, trip, db } = useData();
  const tahunIni = hariIniWit().slice(0, 4);
  const [tahun, setTahun] = useState(tahunIni);

  const daftarTahun = useMemo(() => {
    const s = new Set([tahunIni]);
    pesanan.forEach((p) => s.add((p.mulai ?? p.dibuat).slice(0, 4)));
    bayar.forEach((b) => s.add(b.tanggal.slice(0, 4)));
    return [...s].sort().reverse();
  }, [pesanan, bayar, tahunIni]);

  const bulan = useMemo(() => {
    const baris = Array.from({ length: 12 }, (_, i) => {
      const k = `${tahun}-${String(i + 1).padStart(2, "0")}`;
      return { k, pesanan: 0, pax: 0, nilai: 0, masuk: 0, keluar: 0 };
    });
    const ambil = (iso: string | null | undefined) => (iso && iso.startsWith(tahun) ? baris[Number(iso.slice(5, 7)) - 1] : undefined);
    for (const p of pesanan) {
      if (!BERHASIL.includes(p.status)) continue;
      const b = ambil(p.mulai ?? p.dibuat);
      if (!b) continue;
      b.pesanan++;
      b.pax += p.pax;
      b.nilai += p.total ?? 0;
    }
    for (const x of bayar) {
      const b = ambil(x.tanggal);
      if (b) b.masuk += x.jenis === "refund" ? -x.jumlah : x.jumlah;
    }
    for (const x of biaya) {
      const b = ambil(x.tanggal);
      if (b) b.keluar += x.jumlah;
    }
    return baris;
  }, [pesanan, bayar, biaya, tahun]);

  const total = bulan.reduce((s, b) => ({ pesanan: s.pesanan + b.pesanan, pax: s.pax + b.pax, nilai: s.nilai + b.nilai, masuk: s.masuk + b.masuk, keluar: s.keluar + b.keluar }), { pesanan: 0, pax: 0, nilai: 0, masuk: 0, keluar: 0 });
  const puncak = Math.max(1, ...bulan.map((b) => b.nilai));

  const perTrip = useMemo(
    () =>
      trip
        .map((t) => {
          const js = jadwal.filter((j) => j.tripId === t.id && j.mulai.startsWith(tahun) && j.status !== "batal");
          const kuota = js.reduce((s, j) => s + j.kuota, 0);
          const terisi = js.reduce((s, j) => s + j.terisi, 0);
          const ps = pesanan.filter((p) => p.tripId === t.id && BERHASIL.includes(p.status) && (p.mulai ?? "").startsWith(tahun));
          return { t, jadwal: js.length, kuota, terisi, isi: kuota ? Math.round((terisi / kuota) * 100) : 0, nilai: ps.reduce((s, p) => s + (p.total ?? 0), 0) };
        })
        .filter((x) => x.jadwal || x.nilai)
        .sort((a, b) => b.nilai - a.nilai),
    [trip, jadwal, pesanan, tahun],
  );

  const privat = pesanan.filter((p) => p.jenis === "private" && (p.mulai ?? p.dibuat).startsWith(tahun));
  const privatJadi = privat.filter((p) => BERHASIL.includes(p.status));

  const perSumber = useMemo(() => {
    const m = new Map<SumberPesanan, { n: number; jadi: number }>();
    for (const p of pesanan) {
      if (!(p.mulai ?? p.dibuat).startsWith(tahun)) continue;
      const x = m.get(p.sumber) ?? { n: 0, jadi: 0 };
      x.n++;
      if (BERHASIL.includes(p.status)) x.jadi++;
      m.set(p.sumber, x);
    }
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n);
  }, [pesanan, tahun]);

  if (db !== "ok") return <Kosong judul="Database belum tersambung" isi="Laporan dihitung dari pesanan, pembayaran, dan pengeluaran di database." />;

  function csv() {
    unduhCsv(
      `laporan-${tahun}`,
      ["Bulan", "Pesanan jadi", "Peserta", "Nilai pesanan", "Uang masuk bersih", "Pengeluaran", "Selisih kas"],
      bulan.map((b) => [b.k, b.pesanan, b.pax, b.nilai, b.masuk, b.keluar, b.masuk - b.keluar]),
    );
  }

  return (
    <div>
      <KepalaLayar
        judul="Laporan"
        ket="Pesanan dihitung per bulan keberangkatan, hanya yang sudah DP, lunas, atau selesai. Uang masuk dan pengeluaran per tanggal transaksi."
        aksi={
          <div className="flex gap-2">
            <select className={`${masukan} w-44!`} aria-label="Tahun" value={tahun} onChange={(e) => setTahun(e.target.value)}>
              {daftarTahun.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <Tombol varian="garis" onClick={csv}>
              Unduh CSV
            </Tombol>
          </div>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Angka label="Nilai pesanan" nilai={rupiah(total.nilai)} ket={`${total.pesanan} pesanan · ${total.pax} peserta`} nada="biru" />
        <Angka label="Uang masuk bersih" nilai={rupiah(total.masuk)} />
        <Angka label="Pengeluaran" nilai={rupiah(total.keluar)} />
        <Angka label="Private trip jadi" nilai={`${privatJadi.length} dari ${privat.length}`} ket={privat.length ? `${Math.round((privatJadi.length / privat.length) * 100)}% permintaan jadi pesanan` : "Belum ada permintaan"} />
      </div>

      <Kartu className="mt-6" judul={`Per bulan ${tahun}`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="text-left text-xs text-redup">
                <th className="py-2 font-bold">Bulan</th>
                <th className="w-[30%] py-2 font-bold">Nilai pesanan</th>
                <th className="py-2 text-right font-bold">Pesanan</th>
                <th className="py-2 text-right font-bold">Peserta</th>
                <th className="py-2 text-right font-bold">Masuk</th>
                <th className="py-2 text-right font-bold">Keluar</th>
                <th className="py-2 text-right font-bold">Selisih</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-panel-garis">
              {bulan.map((b) => (
                <tr key={b.k} className={b.k === kunciBulan(hariIniWit()) ? "bg-emas-100/50" : ""}>
                  <td className="py-2.5 font-bold">{labelBulanPendek(b.k)}</td>
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 flex-1 rounded-full bg-panel-lembut">
                        <div className="h-full rounded-full bg-navy-700" style={{ width: `${(b.nilai / puncak) * 100}%` }} />
                      </div>
                      <span className="angka w-20 text-right text-xs text-redup">{b.nilai ? rupiahRingkas(b.nilai) : "—"}</span>
                    </div>
                  </td>
                  <td className="angka py-2.5 text-right">{b.pesanan || "—"}</td>
                  <td className="angka py-2.5 text-right">{b.pax || "—"}</td>
                  <td className="angka py-2.5 text-right">{b.masuk ? rupiah(b.masuk) : "—"}</td>
                  <td className="angka py-2.5 text-right">{b.keluar ? rupiah(b.keluar) : "—"}</td>
                  <td className={`angka py-2.5 text-right font-bold ${b.masuk - b.keluar < 0 ? "text-bahaya" : ""}`}>{b.masuk || b.keluar ? rupiah(b.masuk - b.keluar) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Kartu>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Kartu judul="Per trip" ket="Tingkat keterisian kursi jadwal tahun ini (kursi yang sudah DP).">
          {perTrip.length === 0 ? (
            <p className="text-sm text-redup">Belum ada jadwal tahun ini.</p>
          ) : (
            <ul className="grid gap-4">
              {perTrip.map((x) => (
                <li key={x.t.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate font-bold">{x.t.nama}</span>
                    <span className="angka shrink-0 text-sm">{rupiah(x.nilai)}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-2.5 flex-1 rounded-full bg-panel-lembut">
                      <div className="h-full rounded-full bg-laguna-600" style={{ width: `${Math.min(100, x.isi)}%` }} />
                    </div>
                    <span className="angka w-44 text-right text-xs text-redup">
                      {x.isi}% · {x.terisi}/{x.kuota} kursi · {x.jadwal} jadwal
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Kartu>
        <Kartu judul="Asal pesanan" ket="Dari mana tamu datang, dan berapa yang jadi.">
          {perSumber.length === 0 ? (
            <p className="text-sm text-redup">Belum ada pesanan tahun ini.</p>
          ) : (
            <ul className="divide-y divide-panel-garis">
              {perSumber.map(([s, x]) => (
                <li key={s} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="font-bold">{LABEL_SUMBER[s]}</span>
                  <span className="angka text-redup">
                    {x.n} pesanan · <b className="text-tinta">{x.jadi} jadi</b> ({Math.round((x.jadi / x.n) * 100)}%)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Kartu>
      </div>
    </div>
  );
}
