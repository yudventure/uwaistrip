"use client";

import { useMemo, useState } from "react";

import { durasiPendek, hariIniWit, kunciBulan, labelBulan, rentangTanggal, rupiah, rupiahRingkas, selisihHari, tambahHari } from "@/lib/format";
import { bolehLayar, bolehProduk, lihatRupiah, pengelolaSistem } from "@/lib/peran";
import { api, pesanGalat } from "../api";
import { useData } from "../data";
import { LABEL_STATUS_JADWAL, NADA_JADWAL } from "../laci-jadwal";
import { aktif, perluTindakan, sisaTagihan } from "../status";
import { Angka, BilahKursi, Kartu, KepalaLayar, Kosong, Pil, Tombol, useToast } from "../ui";

function SapaanWaktu() {
  const jam = new Date(Date.now() + 9 * 3600e3).getUTCHours();
  return jam < 11 ? "Selamat pagi" : jam < 15 ? "Selamat siang" : jam < 18 ? "Selamat sore" : "Selamat malam";
}

export default function Ringkasan() {
  const { akun, db, pesanan, jadwal, trip, bayar, pengaturan, trip1, bukaJadwal, bukaPesanan, keLayar, bukaFormPesanan, muat } = useData();
  const toast = useToast();
  const [isi, setIsi] = useState(false);
  const rp = lihatRupiah(akun.peran);
  const hari = hariIniWit();
  const bulan = kunciBulan(hari);

  const angka = useMemo(() => {
    const baru = pesanan.filter((p) => p.status === "baru");
    const sampai = tambahHari(hari, 30);
    const berangkat30 = jadwal.filter((j) => j.mulai >= hari && j.mulai <= sampai && j.status !== "batal").reduce((s, j) => s + j.terisi, 0);
    const masukBulan = bayar.filter((b) => kunciBulan(b.tanggal) === bulan).reduce((s, b) => s + (b.jenis === "refund" ? -b.jumlah : b.jumlah), 0);
    const piutang = pesanan.filter((p) => aktif(p) && p.dibayar > 0).reduce((s, p) => s + (sisaTagihan(p) ?? 0), 0);
    return { baruOpen: baru.filter((p) => p.jenis === "open").length, baruPrivate: baru.filter((p) => p.jenis === "private").length, berangkat30, masukBulan, piutang };
  }, [pesanan, jadwal, bayar, hari, bulan]);

  const tindakan = useMemo(
    () =>
      pesanan
        .map((p) => ({ p, t: perluTindakan(p, pengaturan.pelunasanHari ?? 14) }))
        .filter((x): x is { p: typeof x.p; t: NonNullable<typeof x.t> } => !!x.t)
        .sort((a, b) => (a.p.mulai ?? "9999").localeCompare(b.p.mulai ?? "9999"))
        .slice(0, 8),
    [pesanan, pengaturan.pelunasanHari],
  );
  const terdekat = jadwal.filter((j) => j.selesai >= hari && j.status !== "batal").sort((a, b) => a.mulai.localeCompare(b.mulai)).slice(0, 8);

  async function isiContoh() {
    setIsi(true);
    try {
      const r = await api<{ terisi: string[] }>("/api/contoh", { body: {} });
      toast(r.terisi.length ? `Ditambahkan: ${r.terisi.join(", ")}.` : "Data sudah ada; tidak ada yang ditambahkan.");
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    } finally {
      setIsi(false);
    }
  }

  return (
    <div>
      <KepalaLayar
        judul={`${SapaanWaktu()}, ${akun.nama.split(" ")[0]}`}
        ket={`${labelBulan(bulan)} · Raja Ampat (WIT)`}
        aksi={
          bolehProduk(akun.peran) && db === "ok" ? (
            <>
              <Tombol varian="garis" onClick={() => bukaFormPesanan({ jenis: "private" })}>
                Catat permintaan private
              </Tombol>
              <Tombol onClick={() => bukaFormPesanan({ jenis: "open" })}>Catat pesanan open trip</Tombol>
            </>
          ) : undefined
        }
      />

      {db !== "ok" && pengelolaSistem(akun.peran) && (
        <Kartu className="mb-6" judul="Sambungkan database Hostinger" ket="Situs publik sudah jalan dengan data contoh. Supaya pesanan tersimpan dan produk bisa diubah, isi database dulu.">
          <ol className="grid gap-2 text-sm">
            <li>
              <b>1.</b> hPanel → <b>Databases → MySQL Databases</b>: buat database dan penggunanya (nama berawalan <code>u…_</code>).
            </li>
            <li>
              <b>2.</b> hPanel → <b>Websites → Node.js</b> → aplikasi ini → <b>Environment variables</b>: isi <code>DB_NAME</code>, <code>DB_USER</code>, <code>DB_PASSWORD</code> (ganti tanda “-”), biarkan <code>DB_HOST=127.0.0.1</code>.
            </li>
            <li>
              <b>3.</b> Restart aplikasi. Tabel dibuat otomatis saat halaman ini dibuka lagi.
            </li>
          </ol>
          <div className="mt-4">
            <Tombol varian="garis" onClick={() => keLayar("pengaturan")}>
              Lihat diagnosis database
            </Tombol>
          </div>
        </Kartu>
      )}

      {db === "ok" && trip.length === 0 && bolehProduk(akun.peran) && (
        <Kartu className="mb-6" judul="Database tersambung, katalog masih kosong" ket="Mulai dengan data contoh (3 open trip, 9 jadwal, 3 paket private, tabel tarif, dan beberapa pesanan contoh) lalu ubah sesuai trip asli, atau tambah trip sendiri.">
          <div className="flex flex-wrap gap-2">
            <Tombol onClick={isiContoh} disabled={isi}>
              {isi ? "Mengisi…" : "Isi data contoh"}
            </Tombol>
            <Tombol varian="garis" onClick={() => keLayar("trip")}>
              Tambah trip sendiri
            </Tombol>
          </div>
        </Kartu>
      )}

      {akun.peran !== "pemandu" && (
        <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
          <Angka label="Pesanan baru" nilai={angka.baruOpen + angka.baruPrivate} ket={`${angka.baruOpen} open trip · ${angka.baruPrivate} private`} nada="biru" />
          <Angka label="Berangkat 30 hari" nilai={`${angka.berangkat30} org`} ket="Peserta yang sudah DP/lunas" />
          {rp && <Angka label="Diterima bulan ini" nilai={rupiahRingkas(angka.masukBulan)} ket={rupiah(angka.masukBulan)} />}
          {rp && <Angka label="Piutang pelunasan" nilai={rupiahRingkas(angka.piutang)} ket="Sisa tagihan pesanan ber-DP" />}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <Kartu judul="Keberangkatan terdekat" aksi={bolehLayar(akun.peran, "jadwal") && <Tombol varian="garis" kecil onClick={() => keLayar("jadwal")}>Semua jadwal</Tombol>}>
          {terdekat.length === 0 ? (
            <Kosong judul="Belum ada jadwal mendatang" isi={db === "ok" ? "Tambahkan jadwal di menu Jadwal & manifest." : undefined} />
          ) : (
            <ul className="grid gap-2">
              {terdekat.map((j) => {
                const t = trip1(j.tripId);
                const lagi = selisihHari(hari, j.mulai);
                return (
                  <li key={j.id}>
                    <button onClick={() => bukaJadwal(j.id)} className="grid w-full gap-2 rounded-2xl px-3 py-3 text-left ring-1 ring-panel-garis transition hover:bg-panel-latar sm:grid-cols-[7.5rem_minmax(0,1fr)_9rem] sm:items-center">
                      <span>
                        <span className="block text-sm font-bold">{rentangTanggal(j.mulai, j.selesai)}</span>
                        <span className="block text-xs text-redup">{lagi > 0 ? `${lagi} hari lagi` : lagi === 0 ? "Hari ini" : "Sedang berjalan"}</span>
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-bold">{t?.nama ?? "Trip"}</span>
                        <span className="block text-xs text-redup">{t ? durasiPendek(t.hari, t.malam) : ""} · {t?.titikKumpul}</span>
                      </span>
                      <span className="grid gap-1.5">
                        <span className="flex items-center justify-between text-xs">
                          <b className="angka">
                            {j.terisi}/{j.kuota}
                          </b>
                          {j.status !== "buka" ? <Pil nada={NADA_JADWAL[j.status]}>{LABEL_STATUS_JADWAL[j.status]}</Pil> : j.ditahan > 0 ? <span className="text-emas-700">+{j.ditahan} tunggu DP</span> : null}
                        </span>
                        <BilahKursi terisi={j.terisi} ditahan={j.ditahan} kuota={j.kuota} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Kartu>

        {akun.peran !== "pemandu" && (
          <Kartu judul="Perlu tindakan" ket="Pesanan baru, DP yang belum masuk, dan pelunasan yang jatuh tempo.">
            {tindakan.length === 0 ? (
              <Kosong judul="Semua beres" isi="Tidak ada pesanan yang menunggu tindakan." />
            ) : (
              <ul className="divide-y divide-panel-garis">
                {tindakan.map(({ p, t }) => (
                  <li key={p.id}>
                    <button onClick={() => bukaPesanan(p.id)} className="flex w-full items-start gap-3 py-3 text-left">
                      <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${t.nada === "merah" ? "bg-bahaya" : t.nada === "kuning" ? "bg-waspada" : t.nada === "hijau" ? "bg-sukses" : "bg-emas-500"}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-bold text-emas-700">{t.label}</span>
                        <span className="block truncate font-bold">{p.nama}</span>
                        <span className="block truncate text-xs text-redup">
                          {p.kode} · {p.judul || "Private trip"} · {p.pax} org{p.mulai ? ` · ${rentangTanggal(p.mulai, p.selesai ?? p.mulai)}` : ""}
                        </span>
                      </span>
                      {rp && p.total != null && <span className="angka hidden shrink-0 text-sm font-bold sm:block">{rupiah(sisaTagihan(p))}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Kartu>
        )}
      </div>
    </div>
  );
}
