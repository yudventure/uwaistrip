"use client";

import { useMemo, useState } from "react";

import { LABEL_STATUS, nomorWa, rupiah, tanggal, waLink } from "@/lib/format";
import { lihatRupiah } from "@/lib/peran";
import type { Pesanan } from "@/lib/tipe";
import { unduhCsv } from "../csv";
import { useData } from "../data";
import { NADA_STATUS } from "../status";
import { Kartu, KepalaLayar, Kosong, masukan, Pil, Tombol } from "../ui";

type Tamu = { kunci: string; nama: string; telepon: string; email: string; asal: string; pesanan: Pesanan[]; trip: number; belanja: number; terakhir: string };

/** Daftar tamu dari pesanan, digabung per nomor WhatsApp (atau nama bila tanpa nomor). */
export default function DaftarTamu() {
  const { pesanan, akun, bukaPesanan, cari, setCari } = useData();
  const rp = lihatRupiah(akun.peran);
  const [buka, setBuka] = useState<string | null>(null);
  const tamu = useMemo(() => {
    const m = new Map<string, Tamu>();
    for (const p of [...pesanan].sort((a, b) => a.dibuat.localeCompare(b.dibuat))) {
      const k = nomorWa(p.telepon) || p.nama.toLowerCase().trim();
      const t = m.get(k) ?? { kunci: k, nama: p.nama, telepon: p.telepon, email: "", asal: "", pesanan: [], trip: 0, belanja: 0, terakhir: "" };
      t.nama = p.nama;
      t.email ||= p.email;
      t.asal ||= p.asal;
      t.pesanan.push(p);
      if (p.status !== "batal") {
        t.trip++;
        t.belanja += p.dibayar;
      }
      t.terakhir = [t.terakhir, p.mulai ?? p.dibuat.slice(0, 10)].sort().pop()!;
      m.set(k, t);
    }
    const q = cari.toLowerCase().trim();
    return [...m.values()]
      .filter((t) => !q || t.nama.toLowerCase().includes(q) || nomorWa(t.telepon).includes(q.replace(/\D/g, "") || "§") || t.asal.toLowerCase().includes(q))
      .sort((a, b) => b.terakhir.localeCompare(a.terakhir));
  }, [pesanan, cari]);

  return (
    <div>
      <KepalaLayar
        judul="Tamu"
        ket="Semua pemesan, digabung per nomor WhatsApp. Tamu yang kembali ditandai — cocok untuk kabar jadwal baru atau promo."
        aksi={
          <Tombol
            varian="garis"
            disabled={!tamu.length}
            onClick={() =>
              unduhCsv(
                "tamu-uwais",
                ["Nama", "Telepon", "Email", "Asal", "Jumlah trip", ...(rp ? ["Total dibayar"] : []), "Terakhir"],
                tamu.map((t) => [t.nama, t.telepon, t.email, t.asal, t.trip, ...(rp ? [t.belanja] : []), t.terakhir]),
              )
            }
          >
            Unduh CSV
          </Tombol>
        }
      />
      <input className={`${masukan} mb-5 max-w-md`} placeholder="Cari nama, telepon, kota" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari tamu" />
      {tamu.length === 0 ? (
        <Kosong judul="Belum ada tamu" />
      ) : (
        <Kartu className="p-0 sm:p-0">
          <ul className="divide-y divide-panel-garis">
            {tamu.map((t) => (
              <li key={t.kunci}>
                <button onClick={() => setBuka(buka === t.kunci ? null : t.kunci)} aria-expanded={buka === t.kunci} className="grid w-full gap-1 px-5 py-3.5 text-left hover:bg-panel-latar sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_6rem_9rem] sm:items-center sm:gap-4">
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 font-bold">
                      <span className="truncate">{t.nama}</span>
                      {t.trip > 1 && <Pil nada="emas">Tamu kembali</Pil>}
                    </span>
                    <span className="block truncate text-xs text-redup">{[t.telepon, t.email, t.asal].filter(Boolean).join(" · ")}</span>
                  </span>
                  <span className="text-sm text-redup">Terakhir {tanggal(t.terakhir)}</span>
                  <span className="angka text-sm">{t.trip} trip</span>
                  {rp && <span className="angka text-sm font-bold sm:text-right">{rupiah(t.belanja)}</span>}
                </button>
                {buka === t.kunci && (
                  <div className="bg-panel-latar px-5 pb-4 pt-1">
                    <ul className="grid gap-1.5">
                      {t.pesanan.map((p) => (
                        <li key={p.id}>
                          <button onClick={() => bukaPesanan(p.id)} className="flex w-full items-center gap-3 rounded-xl bg-white px-3 py-2 text-left text-sm ring-1 ring-panel-garis hover:ring-navy-700/40">
                            <span className="min-w-0 flex-1 truncate">
                              <b>{p.kode}</b> · {p.judul || "Private trip"} · {tanggal(p.mulai)} · {p.pax} org
                            </span>
                            <Pil nada={NADA_STATUS[p.status]}>{LABEL_STATUS[p.status]}</Pil>
                          </button>
                        </li>
                      ))}
                    </ul>
                    {t.telepon && (
                      <a href={waLink(t.telepon)} target="_blank" rel="noopener" className="mt-3 inline-flex min-h-9 items-center rounded-full bg-wa px-4 text-sm font-bold text-white">
                        Chat WhatsApp
                      </a>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Kartu>
      )}
    </div>
  );
}
