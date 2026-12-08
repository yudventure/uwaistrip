"use client";

import { useMemo, useState } from "react";

import { hariIniWit, kunciBulan, labelBulan, rupiah, tanggal } from "@/lib/format";
import { bolehBayar } from "@/lib/peran";
import type { KategoriBiaya } from "@/lib/tipe";
import { api, pesanGalat } from "../api";
import { unduhCsv } from "../csv";
import { useData } from "../data";
import { LABEL_BIAYA } from "../laci-jadwal";
import { LABEL_BAYAR } from "../laci-pesanan";
import { sisaTagihan } from "../status";
import { Angka, Bidang, Kartu, KepalaLayar, Kosong, KolomRupiah, masukan, Modal, Pil, Tombol, useToast } from "../ui";

function FormBiaya({ buka, tutup }: { buka: boolean; tutup: () => void }) {
  const { jadwal, trip1, muat } = useData();
  const toast = useToast();
  const [f, setF] = useState({ tanggal: hariIniWit(), kategori: "kapal" as KategoriBiaya, jumlah: null as number | null, keberangkatanId: "", catatan: "" });
  const pilihan = useMemo(() => [...jadwal].filter((j) => j.status !== "batal").sort((a, b) => b.mulai.localeCompare(a.mulai)).slice(0, 60), [jadwal]);
  async function simpan() {
    try {
      await api("/api/biaya", { body: f });
      toast("Pengeluaran dicatat.");
      setF({ ...f, jumlah: null, catatan: "" });
      tutup();
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }
  return (
    <Modal
      buka={buka}
      tutup={tutup}
      judul="Catat pengeluaran"
      kaki={
        <>
          <Tombol varian="garis" onClick={tutup}>
            Batal
          </Tombol>
          <Tombol onClick={simpan} disabled={!f.jumlah}>
            Simpan
          </Tombol>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Bidang label="Tanggal">
          <input type="date" className={masukan} value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} />
        </Bidang>
        <Bidang label="Kategori">
          <select className={masukan} value={f.kategori} onChange={(e) => setF({ ...f, kategori: e.target.value as KategoriBiaya })}>
            {Object.entries(LABEL_BIAYA).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </Bidang>
        <Bidang label="Jumlah">
          <KolomRupiah nilai={f.jumlah} kosongBoleh ubah={(n) => setF({ ...f, jumlah: n })} />
        </Bidang>
        <Bidang label="Untuk jadwal (opsional)" ket="Agar masuk laba-rugi per keberangkatan.">
          <select className={masukan} value={f.keberangkatanId} onChange={(e) => setF({ ...f, keberangkatanId: e.target.value })}>
            <option value="">Umum (tidak terkait jadwal)</option>
            {pilihan.map((j) => (
              <option key={j.id} value={j.id}>
                {tanggal(j.mulai)} · {trip1(j.tripId)?.nama ?? "Trip"}
              </option>
            ))}
          </select>
        </Bidang>
        <Bidang label="Catatan" className="sm:col-span-2">
          <input className={masukan} value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} placeholder="Mis. Speedboat Pak Yusuf, 2 hari" />
        </Bidang>
      </div>
    </Modal>
  );
}

export default function Keuangan() {
  const { bayar, biaya, pesanan, akun, db, muat, bukaPesanan, trip1, jadwal1 } = useData();
  const toast = useToast();
  const [bulan, setBulan] = useState(kunciBulan(hariIniWit()));
  const [form, setForm] = useState(false);
  const boleh = bolehBayar(akun.peran);
  const pesanan1 = useMemo(() => new Map(pesanan.map((p) => [p.id, p])), [pesanan]);

  const daftarBulan = useMemo(() => {
    const s = new Set<string>([kunciBulan(hariIniWit())]);
    bayar.forEach((b) => s.add(kunciBulan(b.tanggal)));
    biaya.forEach((b) => s.add(kunciBulan(b.tanggal)));
    return [...s].sort().reverse();
  }, [bayar, biaya]);

  const masuk = bayar.filter((b) => kunciBulan(b.tanggal) === bulan).sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  const keluar = biaya.filter((b) => kunciBulan(b.tanggal) === bulan).sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  const totalMasuk = masuk.filter((b) => b.jenis !== "refund").reduce((s, b) => s + b.jumlah, 0);
  const totalRefund = masuk.filter((b) => b.jenis === "refund").reduce((s, b) => s + b.jumlah, 0);
  const totalKeluar = keluar.reduce((s, b) => s + b.jumlah, 0);
  const bersih = totalMasuk - totalRefund - totalKeluar;

  const piutang = pesanan
    .filter((p) => ["dp", "lunas", "menunggu_dp", "penawaran"].includes(p.status) && (sisaTagihan(p) ?? 0) > 0 && p.total)
    .sort((a, b) => (a.mulai ?? "9999").localeCompare(b.mulai ?? "9999"));
  const totalPiutang = piutang.reduce((s, p) => s + (sisaTagihan(p) ?? 0), 0);

  async function hapusBiaya(id: string) {
    if (!confirm("Hapus pengeluaran ini?")) return;
    try {
      await api(`/api/biaya/${id}`, { method: "DELETE" });
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }
  function csv() {
    unduhCsv(
      `keuangan-${bulan}`,
      ["Tanggal", "Arah", "Jenis/Kategori", "Jumlah", "Pesanan/Jadwal", "Catatan", "Dicatat oleh"],
      [
        ...masuk.map((b) => {
          const p = pesanan1.get(b.pesananId);
          return [b.tanggal, b.jenis === "refund" ? "Keluar (refund)" : "Masuk", LABEL_BAYAR[b.jenis], b.jenis === "refund" ? -b.jumlah : b.jumlah, p ? `${p.kode} ${p.nama}` : "", b.catatan, b.oleh];
        }),
        ...keluar.map((b) => {
          const j = jadwal1(b.keberangkatanId);
          return [b.tanggal, "Keluar", LABEL_BIAYA[b.kategori], -b.jumlah, j ? `${tanggal(j.mulai)} ${trip1(j.tripId)?.nama ?? ""}` : "", b.catatan, b.oleh];
        }),
      ],
    );
  }

  if (db !== "ok") return <Kosong judul="Database belum tersambung" isi="Pembayaran dan pengeluaran tersimpan di database. Sambungkan database lebih dulu." />;

  return (
    <div>
      <KepalaLayar
        judul="Keuangan"
        ket="Uang masuk dari pembayaran tamu, refund, dan pengeluaran operasional per bulan. Pembayaran dicatat dari laci pesanan."
        aksi={
          <div className="flex flex-wrap gap-2">
            <select className={`${masukan} w-44!`} aria-label="Bulan" value={bulan} onChange={(e) => setBulan(e.target.value)}>
              {daftarBulan.map((b) => (
                <option key={b} value={b}>
                  {labelBulan(b)}
                </option>
              ))}
            </select>
            <Tombol varian="garis" onClick={csv}>
              Unduh CSV
            </Tombol>
            {boleh && <Tombol onClick={() => setForm(true)}>Catat pengeluaran</Tombol>}
          </div>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Angka label="Uang masuk" nilai={rupiah(totalMasuk)} ket={`${masuk.filter((b) => b.jenis !== "refund").length} pembayaran`} />
        <Angka label="Refund" nilai={rupiah(totalRefund)} />
        <Angka label="Pengeluaran" nilai={rupiah(totalKeluar)} ket={`${keluar.length} catatan`} />
        <Angka label="Arus kas bersih" nilai={rupiah(bersih)} nada="biru" ket={labelBulan(bulan)} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Kartu judul="Pembayaran masuk" ket={labelBulan(bulan)}>
          {masuk.length === 0 ? (
            <p className="text-sm text-redup">Belum ada pembayaran bulan ini.</p>
          ) : (
            <ul className="divide-y divide-panel-garis">
              {masuk.map((b) => {
                const p = pesanan1.get(b.pesananId);
                return (
                  <li key={b.id}>
                    <button className="flex w-full items-center gap-3 py-3 text-left hover:bg-panel-latar" onClick={() => p && bukaPesanan(p.id)}>
                      <span className="angka w-16 shrink-0 text-sm text-redup">{tanggal(b.tanggal).replace(/ \d{4}$/, "")}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold">{p ? p.nama : "Pesanan terhapus"}</span>
                        <span className="block truncate text-sm text-redup">
                          {p?.kode} · {LABEL_BAYAR[b.jenis]} · {b.metode || "transfer"}
                        </span>
                      </span>
                      <span className={`angka shrink-0 font-bold ${b.jenis === "refund" ? "text-bahaya" : "text-sukses"}`}>
                        {b.jenis === "refund" ? "−" : "+"}
                        {rupiah(b.jumlah)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Kartu>

        <Kartu judul="Pengeluaran" ket={labelBulan(bulan)}>
          {keluar.length === 0 ? (
            <p className="text-sm text-redup">Belum ada pengeluaran bulan ini.</p>
          ) : (
            <ul className="divide-y divide-panel-garis">
              {keluar.map((b) => {
                const j = jadwal1(b.keberangkatanId);
                return (
                  <li key={b.id} className="flex items-center gap-3 py-3">
                    <span className="angka w-16 shrink-0 text-sm text-redup">{tanggal(b.tanggal).replace(/ \d{4}$/, "")}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{LABEL_BIAYA[b.kategori]}</span>
                      <span className="block truncate text-sm text-redup">
                        {j ? `${tanggal(j.mulai)} · ${trip1(j.tripId)?.nama ?? ""}` : "Umum"}
                        {b.catatan && ` · ${b.catatan}`}
                      </span>
                    </span>
                    <span className="angka shrink-0 font-bold">{rupiah(b.jumlah)}</span>
                    {boleh && (
                      <button className="grid size-9 shrink-0 place-items-center rounded-full text-redup hover:bg-bahaya-lembut hover:text-bahaya" onClick={() => hapusBiaya(b.id)} aria-label="Hapus pengeluaran">
                        ×
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Kartu>
      </div>

      <Kartu className="mt-6" judul="Piutang tamu" ket={`Sisa tagihan pesanan aktif: ${rupiah(totalPiutang)}`}>
        {piutang.length === 0 ? (
          <p className="text-sm text-redup">Tidak ada tagihan tersisa.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-xs text-redup">
                  <th className="py-2 font-bold">Pesanan</th>
                  <th className="py-2 font-bold">Berangkat</th>
                  <th className="py-2 text-right font-bold">Total</th>
                  <th className="py-2 text-right font-bold">Dibayar</th>
                  <th className="py-2 text-right font-bold">Sisa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-panel-garis">
                {piutang.map((p) => (
                  <tr key={p.id} className="cursor-pointer hover:bg-panel-latar" onClick={() => bukaPesanan(p.id)}>
                    <td className="py-2.5">
                      <b>{p.nama}</b> <span className="text-redup">· {p.kode}</span>
                      {p.contoh && (
                        <Pil nada="kuning" className="ml-2">
                          contoh
                        </Pil>
                      )}
                    </td>
                    <td className="angka py-2.5">{p.mulai ? tanggal(p.mulai) : "—"}</td>
                    <td className="angka py-2.5 text-right">{rupiah(p.total ?? 0)}</td>
                    <td className="angka py-2.5 text-right">{rupiah(p.dibayar)}</td>
                    <td className="angka py-2.5 text-right font-bold text-bahaya">{rupiah(sisaTagihan(p) ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Kartu>
      <FormBiaya buka={form} tutup={() => setForm(false)} />
    </div>
  );
}
