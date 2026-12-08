"use client";

import { useMemo } from "react";

import { LABEL_STATUS, rentangTanggal, rupiah, tanggal, waktu } from "@/lib/format";
import { bolehCatat, lihatRupiah } from "@/lib/peran";
import type { StatusPesanan } from "@/lib/tipe";
import { useData } from "../data";
import { NADA_STATUS } from "../status";
import { cocokCari } from "./pesanan";
import { Angka, KepalaLayar, masukan, Pil, Tombol } from "../ui";

const KOLOM: { status: StatusPesanan; ket: string }[] = [
  { status: "baru", ket: "Permintaan masuk, belum dibalas" },
  { status: "penawaran", ket: "Penawaran harga sudah dikirim" },
  { status: "dp", ket: "Uang muka diterima" },
  { status: "lunas", ket: "Siap berangkat" },
];

/** Alur permintaan private trip: permintaan → penawaran → DP → lunas. */
export default function Private() {
  const { pesanan, akun, bukaPesanan, bukaFormPesanan, cari, setCari, db } = useData();
  const rp = lihatRupiah(akun.peran);
  const daftar = useMemo(() => pesanan.filter((p) => p.jenis === "private" && cocokCari(p, cari)), [pesanan, cari]);
  const tahun = String(new Date().getFullYear());
  const tahunIni = daftar.filter((p) => p.dibuat.startsWith(tahun));
  const jadi = tahunIni.filter((p) => ["dp", "lunas", "selesai"].includes(p.status));
  const nilaiPipa = daftar.filter((p) => p.status === "penawaran").reduce((s, p) => s + (p.total ?? 0), 0);
  const lainnya = daftar.filter((p) => p.status === "selesai" || p.status === "batal" || p.status === "menunggu_dp").sort((a, b) => b.diubah.localeCompare(a.diubah));

  return (
    <div>
      <KepalaLayar
        judul="Private trip"
        ket="Permintaan private trip dari website dan WhatsApp. Kirim penawaran dari laci pesanan (templat WhatsApp siap pakai), lalu catat DP."
        aksi={bolehCatat(akun.peran) && db === "ok" ? <Tombol onClick={() => bukaFormPesanan({ jenis: "private" })}>Catat permintaan</Tombol> : undefined}
      />
      <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Angka label="Permintaan baru" nilai={daftar.filter((p) => p.status === "baru").length} nada="biru" ket="Perlu dibalas" />
        <Angka label="Menunggu keputusan" nilai={daftar.filter((p) => p.status === "penawaran").length} ket={rp ? `Nilai ${rupiah(nilaiPipa)}` : undefined} />
        <Angka label={`Jadi ${tahun}`} nilai={jadi.length} ket={`dari ${tahunIni.length} permintaan`} />
        <Angka label="Konversi" nilai={tahunIni.length ? `${Math.round((jadi.length / tahunIni.length) * 100)}%` : "—"} ket="Permintaan yang sampai DP" />
      </div>
      <input className={`${masukan} mb-5 max-w-md`} placeholder="Cari nama, kode, telepon" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari permintaan" />
      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
        <div className="grid min-w-[60rem] grid-cols-4 gap-4">
          {KOLOM.map((k) => {
            const isi = daftar.filter((p) => p.status === k.status).sort((a, b) => (a.mulai ?? "9999").localeCompare(b.mulai ?? "9999"));
            return (
              <section key={k.status} className="min-w-0 rounded-3xl bg-white/60 p-3 ring-1 ring-panel-garis">
                <header className="mb-3 px-2 pt-1">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold">{LABEL_STATUS[k.status]}</h2>
                    <span className="angka rounded-full bg-panel-lembut px-2 text-xs font-bold text-redup">{isi.length}</span>
                  </div>
                  <p className="text-xs text-redup">{k.ket}</p>
                </header>
                <ul className="grid gap-2">
                  {isi.map((p) => (
                    <li key={p.id}>
                      <button onClick={() => bukaPesanan(p.id)} className="w-full rounded-2xl bg-white p-3 text-left shadow-kecil ring-1 ring-panel-garis transition hover:ring-navy-700/40">
                        <span className="block truncate font-bold">{p.nama}</span>
                        <span className="block truncate text-sm text-laguna-600">{p.judul || "Private trip"}</span>
                        <span className="mt-1 block text-xs text-redup">
                          {p.mulai ? rentangTanggal(p.mulai, p.selesai ?? p.mulai) : "Tanggal fleksibel"} · {p.pax} orang
                        </span>
                        <span className="mt-2 flex items-center justify-between text-xs">
                          <span className="text-redup">{p.status === "baru" ? `Masuk ${waktu(p.dibuat)}` : p.kode}</span>
                          {rp && p.total != null && <b className="angka">{rupiah(p.total)}</b>}
                        </span>
                      </button>
                    </li>
                  ))}
                  {!isi.length && <li className="rounded-2xl border border-dashed border-panel-garis px-3 py-6 text-center text-xs text-redup">Kosong</li>}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
      {lainnya.length > 0 && (
        <details className="mt-6 rounded-3xl bg-white p-5 ring-1 ring-panel-garis">
          <summary className="font-bold">Selesai, batal, dan lainnya ({lainnya.length})</summary>
          <ul className="mt-3 divide-y divide-panel-garis">
            {lainnya.map((p) => (
              <li key={p.id}>
                <button onClick={() => bukaPesanan(p.id)} className="flex w-full items-center gap-3 py-2.5 text-left">
                  <span className="min-w-0 flex-1 truncate">
                    <b>{p.nama}</b> <span className="text-sm text-redup">· {p.judul} · {tanggal(p.mulai)}</span>
                  </span>
                  <Pil nada={NADA_STATUS[p.status]}>{LABEL_STATUS[p.status]}</Pil>
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
