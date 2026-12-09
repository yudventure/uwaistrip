"use client";

import { useEffect, useState } from "react";

import { durasiPendek, hariIniWit, LABEL_STATUS, rentangTanggal, rupiah, tambahHari, tanggal } from "@/lib/format";
import { bolehBayar, bolehProduk, lihatRupiah } from "@/lib/peran";
import type { KategoriBiaya, Keberangkatan, StatusKeberangkatan } from "@/lib/tipe";
import { api, pesanGalat } from "./api";
import { cetakManifest } from "./cetak";
import { useData } from "./data";
import { NADA_STATUS } from "./status";
import { BilahKursi, Bidang, Kartu, KolomRupiah, Laci, masukan, Modal, Pil, Tombol, useToast } from "./ui";

export const LABEL_STATUS_JADWAL: Record<StatusKeberangkatan, string> = { buka: "Buka", tutup: "Ditutup", batal: "Batal", selesai: "Selesai" };
export const NADA_JADWAL = { buka: "hijau", tutup: "kuning", batal: "merah", selesai: "netral" } as const;
export const LABEL_BIAYA: Record<KategoriBiaya, string> = {
  kapal: "Sewa kapal",
  bbm: "BBM",
  homestay: "Homestay",
  makan: "Makan",
  pemandu: "Pemandu & kru",
  tiket: "Tiket kapal cepat",
  pin: "PIN / retribusi",
  transport: "Transport darat",
  perlengkapan: "Perlengkapan",
  pemasaran: "Pemasaran",
  lainnya: "Lainnya",
};

/** Form tambah/ubah jadwal keberangkatan. */
export function FormJadwal({ awal, buka, tutup }: { awal: Partial<Keberangkatan> | null; buka: boolean; tutup: () => void }) {
  const { trip, muat } = useData();
  const toast = useToast();
  const [f, setF] = useState<Partial<Keberangkatan>>({});
  const [kirim, setKirim] = useState(false);
  useEffect(() => {
    if (buka) setF({ status: "buka", ...awal });
  }, [buka, awal]);
  const t = trip.find((x) => x.id === f.tripId);
  async function simpan() {
    setKirim(true);
    try {
      if (f.id) await api(`/api/jadwal/${f.id}`, { method: "PATCH", body: f });
      else await api("/api/jadwal", { body: f });
      toast("Jadwal disimpan.");
      tutup();
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    } finally {
      setKirim(false);
    }
  }
  return (
    <Modal
      buka={buka}
      tutup={tutup}
      judul={f.id ? "Ubah jadwal" : "Tambah jadwal"}
      kaki={
        <>
          <Tombol varian="garis" onClick={tutup}>
            Batal
          </Tombol>
          <Tombol onClick={simpan} disabled={kirim || !f.tripId || !f.mulai || !f.selesai}>
            {kirim ? "Menyimpan…" : "Simpan"}
          </Tombol>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Bidang label="Trip" className="sm:col-span-2">
          <select
            className={masukan}
            value={f.tripId ?? ""}
            disabled={!!f.id}
            onChange={(e) => {
              const tt = trip.find((x) => x.id === e.target.value);
              setF({ ...f, tripId: e.target.value, kuota: f.kuota ?? tt?.kuota, selesai: f.mulai && tt ? tambahHari(f.mulai, tt.hari - 1) : f.selesai });
            }}
          >
            <option value="">— Pilih trip —</option>
            {trip.map((x) => (
              <option key={x.id} value={x.id}>
                {x.nama} ({durasiPendek(x.hari, x.malam)})
              </option>
            ))}
          </select>
        </Bidang>
        <Bidang label="Berangkat">
          <input type="date" className={masukan} value={f.mulai ?? ""} onChange={(e) => setF({ ...f, mulai: e.target.value, selesai: t && e.target.value ? tambahHari(e.target.value, t.hari - 1) : f.selesai })} />
        </Bidang>
        <Bidang label="Pulang">
          <input type="date" className={masukan} value={f.selesai ?? ""} onChange={(e) => setF({ ...f, selesai: e.target.value })} />
        </Bidang>
        <Bidang label="Kuota (kursi)">
          <input type="number" min={1} className={masukan} value={f.kuota ?? t?.kuota ?? 12} onChange={(e) => setF({ ...f, kuota: Number(e.target.value) })} />
        </Bidang>
        <Bidang label="Harga khusus jadwal ini" ket={t ? `Kosong = harga dasar ${rupiah(t.harga)}` : undefined}>
          <KolomRupiah nilai={f.harga ?? null} kosongBoleh ubah={(n) => setF({ ...f, harga: n })} />
        </Bidang>
        <Bidang label="Status" ket="Ditutup: tampil di situs tapi tidak bisa dipesan. Batal/Selesai: tidak tampil.">
          <select className={masukan} value={f.status ?? "buka"} onChange={(e) => setF({ ...f, status: e.target.value as StatusKeberangkatan })}>
            {Object.entries(LABEL_STATUS_JADWAL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </Bidang>
        <Bidang label="Catatan tim">
          <input className={masukan} value={f.catatan ?? ""} onChange={(e) => setF({ ...f, catatan: e.target.value })} placeholder="Mis. kapal: KM Bintang Laut" />
        </Bidang>
        <label className="flex items-start gap-2 text-sm font-bold sm:col-span-2">
          <input type="checkbox" className="mt-0.5 size-5 accent-navy-700" checked={f.pasti === true} onChange={(e) => setF({ ...f, pasti: e.target.checked })} />
          <span>
            Pasti berangkat
            <span className="block text-[13px] font-normal text-redup">
              Centang kalau trip tetap jalan walau peserta minimal{t && t.minimal > 1 ? ` (${t.minimal} orang)` : ""} belum terkumpul. Di situs tampil sebagai Pasti berangkat.
            </span>
          </span>
        </label>
      </div>
    </Modal>
  );
}

export default function LaciJadwal() {
  const { idJadwal, bukaJadwal, jadwal, trip1, pesananJadwal, pesertaDari, bukaPesanan, bukaFormPesanan, akun, biaya, muat } = useData();
  const toast = useToast();
  const [ubah, setUbah] = useState(false);
  const [b, setB] = useState({ tanggal: hariIniWit(), kategori: "kapal" as KategoriBiaya, jumlah: null as number | null, catatan: "" });
  const j = jadwal.find((x) => x.id === idJadwal);
  if (!idJadwal || !j) return null;
  const t = trip1(j.tripId);
  const daftar = pesananJadwal(j.id).sort((a, c) => a.dibuat.localeCompare(c.dibuat));
  const aktif = daftar.filter((p) => p.status !== "batal");
  const rp = lihatRupiah(akun.peran);
  const biayaJ = biaya.filter((x) => x.keberangkatanId === j.id);
  const pendapatan = aktif.reduce((s, p) => s + (p.total ?? 0), 0);
  const diterima = aktif.reduce((s, p) => s + p.dibayar, 0);
  const keluar = biayaJ.reduce((s, x) => s + x.jumlah, 0);
  const namaTercatat = aktif.reduce((s, p) => s + pesertaDari(p.id).length, 0);
  const paxAktif = aktif.reduce((s, p) => s + p.pax, 0);

  async function tambahBiaya() {
    try {
      await api("/api/biaya", { body: { ...b, keberangkatanId: j!.id } });
      toast("Pengeluaran dicatat.");
      setB({ ...b, jumlah: null, catatan: "" });
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }
  async function hapusBiaya(id: string) {
    if (!confirm("Hapus pengeluaran ini?")) return;
    try {
      await api(`/api/biaya/${id}`, { method: "DELETE" });
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }

  return (
    <Laci
      buka
      tutup={() => bukaJadwal(null)}
      judul={t?.nama ?? "Jadwal"}
      sub={
        <span className="flex flex-wrap items-center gap-2">
          <b className="text-tinta">{rentangTanggal(j.mulai, j.selesai)}</b>
          <Pil nada={NADA_JADWAL[j.status]}>{LABEL_STATUS_JADWAL[j.status]}</Pil>
          {t && <span>Titik kumpul {t.titikKumpul}</span>}
        </span>
      }
      kaki={
        <>
          <Tombol kecil onClick={() => cetakManifest(j, t, daftar, pesertaDari)}>
            Cetak manifest
          </Tombol>
          {bolehProduk(akun.peran) && (
            <>
              <Tombol kecil varian="garis" onClick={() => bukaFormPesanan({ jenis: "open", keberangkatanId: j.id })}>
                Tambah pesanan
              </Tombol>
              <Tombol kecil varian="garis" onClick={() => setUbah(true)}>
                Ubah jadwal
              </Tombol>
            </>
          )}
        </>
      }
    >
      <div className="grid gap-4">
        <Kartu>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-emas-700">Kursi</p>
              <p className="angka mt-1 text-3xl font-extrabold text-navy-700">
                {j.terisi}
                <span className="text-lg text-redup">/{j.kuota}</span>
              </p>
            </div>
            <p className="text-sm text-redup">
              {j.ditahan > 0 && `${j.ditahan} menunggu DP · `}sisa {j.sisa} · {namaTercatat}/{paxAktif} nama peserta tercatat
            </p>
          </div>
          <div className="mt-3">
            <BilahKursi terisi={j.terisi} ditahan={j.ditahan} kuota={j.kuota} />
          </div>
          {j.catatan && <p className="mt-3 rounded-2xl bg-panel-latar px-4 py-2 text-sm">{j.catatan}</p>}
        </Kartu>

        <Kartu judul={`Pesanan (${aktif.length})`}>
          {daftar.length === 0 ? (
            <p className="text-sm text-redup">Belum ada pesanan di jadwal ini.</p>
          ) : (
            <ul className="divide-y divide-panel-garis">
              {daftar.map((p) => (
                <li key={p.id}>
                  <button onClick={() => akun.peran !== "pemandu" && bukaPesanan(p.id)} className="flex w-full items-center gap-3 py-2.5 text-left">
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate font-bold ${p.status === "batal" ? "text-redup line-through" : ""}`}>{p.nama}</span>
                      <span className="block text-xs text-redup">
                        {p.kode} · {p.pax} orang · {pesertaDari(p.id).length} nama
                      </span>
                    </span>
                    {rp && p.total != null && <span className="angka hidden text-sm font-bold sm:block">{rupiah(p.total)}</span>}
                    <Pil nada={NADA_STATUS[p.status]}>{LABEL_STATUS[p.status]}</Pil>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Kartu>

        {akun.peran === "pemandu" && (
          <Kartu judul="Manifest">
            <ol className="grid gap-1 text-sm">
              {aktif.flatMap((p) =>
                (pesertaDari(p.id).length ? pesertaDari(p.id) : [{ id: p.id, nama: `${p.nama} (+${p.pax - 1})`, telepon: p.telepon, catatan: "" }]).map((x) => (
                  <li key={x.id}>
                    <b>{x.nama}</b> {x.telepon && <span className="text-redup">· {x.telepon}</span>} {x.catatan && <span className="text-redup">· {x.catatan}</span>}
                  </li>
                )),
              )}
            </ol>
          </Kartu>
        )}

        {rp && (
          <Kartu judul="Laba rugi jadwal" ket="Pendapatan dari total pesanan aktif; pengeluaran yang dicatat untuk jadwal ini.">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Pendapatan", rupiah(pendapatan)],
                ["Sudah diterima", rupiah(diterima)],
                ["Pengeluaran", rupiah(keluar)],
                ["Laba kotor", rupiah(pendapatan - keluar)],
              ].map(([l, v]) => (
                <div key={l} className="rounded-2xl bg-panel-latar px-3 py-2.5">
                  <p className="text-xs text-redup">{l}</p>
                  <p className="angka text-[15px] font-extrabold">{v}</p>
                </div>
              ))}
            </div>
            {biayaJ.length > 0 && (
              <ul className="mt-4 divide-y divide-panel-garis">
                {biayaJ.map((x) => (
                  <li key={x.id} className="flex items-center gap-3 py-2 text-sm">
                    <span className="w-24 shrink-0 text-redup">{tanggal(x.tanggal)}</span>
                    <span className="min-w-0 flex-1 truncate">
                      {LABEL_BIAYA[x.kategori]}
                      {x.catatan && <span className="text-redup"> · {x.catatan}</span>}
                    </span>
                    <span className="angka font-bold">{rupiah(x.jumlah)}</span>
                    {bolehBayar(akun.peran) && (
                      <button onClick={() => hapusBiaya(x.id)} className="grid size-8 place-items-center rounded-full text-redup hover:bg-bahaya-lembut hover:text-bahaya" aria-label="Hapus pengeluaran">
                        ×
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {bolehBayar(akun.peran) && (
              <div className="mt-4 grid gap-3 rounded-2xl border border-dashed border-panel-garis p-4 sm:grid-cols-2">
                <Bidang label="Kategori">
                  <select className={masukan} value={b.kategori} onChange={(e) => setB({ ...b, kategori: e.target.value as KategoriBiaya })}>
                    {Object.entries(LABEL_BIAYA).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </Bidang>
                <Bidang label="Jumlah">
                  <KolomRupiah nilai={b.jumlah} kosongBoleh ubah={(n) => setB({ ...b, jumlah: n })} />
                </Bidang>
                <Bidang label="Tanggal">
                  <input type="date" className={masukan} value={b.tanggal} onChange={(e) => setB({ ...b, tanggal: e.target.value })} />
                </Bidang>
                <Bidang label="Catatan">
                  <input className={masukan} value={b.catatan} onChange={(e) => setB({ ...b, catatan: e.target.value })} />
                </Bidang>
                <div className="sm:col-span-2">
                  <Tombol onClick={tambahBiaya} disabled={!b.jumlah}>
                    Catat pengeluaran
                  </Tombol>
                </div>
              </div>
            )}
          </Kartu>
        )}
      </div>
      <FormJadwal awal={j} buka={ubah} tutup={() => setUbah(false)} />
    </Laci>
  );
}
