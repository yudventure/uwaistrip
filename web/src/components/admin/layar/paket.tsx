"use client";

import { useEffect, useState } from "react";

import { rupiah } from "@/lib/format";
import { bolehProduk } from "@/lib/peran";
import type { PaketPrivate, TarifPrivate } from "@/lib/tipe";
import { api, pesanGalat } from "../api";
import { useData } from "../data";
import { Bidang, Kartu, KepalaLayar, Kosong, KolomRupiah, masukan, Modal, Pil, Tombol, useToast } from "../ui";

function FormPaket({ awal, tutup }: { awal: Partial<PaketPrivate>; tutup: () => void }) {
  const { muat } = useData();
  const toast = useToast();
  const [f, setF] = useState(awal);
  const [poin, setPoin] = useState((awal.poin ?? []).join("\n"));
  async function simpan() {
    try {
      const body = { ...f, poin: poin.split("\n").map((x) => x.trim()).filter(Boolean) };
      if (f.id) await api(`/api/paket/${f.id}`, { method: "PATCH", body });
      else await api("/api/paket", { body });
      toast("Paket disimpan.");
      tutup();
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }
  return (
    <Modal
      buka
      tutup={tutup}
      judul={f.id ? "Ubah paket" : "Paket baru"}
      kaki={
        <>
          <Tombol varian="garis" onClick={tutup}>
            Batal
          </Tombol>
          <Tombol onClick={simpan} disabled={!f.nama}>
            Simpan
          </Tombol>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Bidang label="Nama paket" className="sm:col-span-2">
          <input className={masukan} value={f.nama ?? ""} onChange={(e) => setF({ ...f, nama: e.target.value })} />
        </Bidang>
        <Bidang label="Untuk siapa">
          <input className={masukan} value={f.untuk ?? ""} onChange={(e) => setF({ ...f, untuk: e.target.value })} placeholder="Keluarga & teman, 2–8 orang" />
        </Bidang>
        <Bidang label="Durasi">
          <input className={masukan} value={f.durasi ?? ""} onChange={(e) => setF({ ...f, durasi: e.target.value })} placeholder="4H3M, bisa diubah" />
        </Bidang>
        <Bidang label="Harga mulai">
          <KolomRupiah nilai={f.hargaDari ?? 0} ubah={(n) => setF({ ...f, hargaDari: n ?? 0 })} />
        </Bidang>
        <Bidang label="Satuan harga">
          <input className={masukan} value={f.satuan ?? ""} onChange={(e) => setF({ ...f, satuan: e.target.value })} placeholder="/orang (4 orang)" />
        </Bidang>
        <Bidang label="Deskripsi" className="sm:col-span-2">
          <textarea className={`${masukan} min-h-20`} value={f.teks ?? ""} onChange={(e) => setF({ ...f, teks: e.target.value })} />
        </Bidang>
        <Bidang label="Poin unggulan" ket="Satu per baris, 3 poin ideal." className="sm:col-span-2">
          <textarea className={`${masukan} min-h-20`} value={poin} onChange={(e) => setPoin(e.target.value)} />
        </Bidang>
        <Bidang label="Urutan">
          <input type="number" className={masukan} value={f.urutan ?? 0} onChange={(e) => setF({ ...f, urutan: Number(e.target.value) })} />
        </Bidang>
        <label className="flex items-center gap-2 self-end pb-3 text-sm font-bold">
          <input type="checkbox" className="size-5 accent-navy-700" checked={f.aktif !== false} onChange={(e) => setF({ ...f, aktif: e.target.checked })} />
          Tampil di situs
        </label>
      </div>
    </Modal>
  );
}

function TabelTarif() {
  const { tarif, muat, akun } = useData();
  const toast = useToast();
  const [d, setD] = useState<Partial<TarifPrivate>[]>([]);
  useEffect(() => setD(tarif.length ? tarif : []), [tarif]);
  const boleh = bolehProduk(akun.peran);
  const ubah = (i: number, v: Partial<TarifPrivate>) => setD(d.map((x, j) => (j === i ? { ...x, ...v } : x)));
  async function simpan() {
    try {
      await api("/api/tarif", { method: "PUT", body: { tarif: d } });
      toast("Tabel harga disimpan.");
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }
  return (
    <Kartu judul="Tabel harga private trip" ket="Harga per orang menurut jumlah peserta, tampil di halaman Private Trip. Kosongkan harga untuk “Tanya admin”.">
      <div className="grid gap-2">
        <div className="hidden grid-cols-[1fr_6rem_6rem_12rem_2.5rem] gap-2 px-1 text-xs font-bold text-redup sm:grid">
          <span>Label</span>
          <span>Min</span>
          <span>Maks</span>
          <span>Harga/orang</span>
        </div>
        {d.map((x, i) => (
          <div key={i} className="grid grid-cols-2 gap-2 rounded-2xl bg-panel-latar p-2 sm:grid-cols-[1fr_6rem_6rem_12rem_2.5rem] sm:bg-transparent sm:p-0">
            <input className={`${masukan} col-span-2 sm:col-span-1`} aria-label="Label" value={x.label ?? ""} onChange={(e) => ubah(i, { label: e.target.value })} placeholder="3–4 orang" disabled={!boleh} />
            <input type="number" className={masukan} aria-label="Peserta minimum" value={x.minPax ?? 1} onChange={(e) => ubah(i, { minPax: Number(e.target.value) })} disabled={!boleh} />
            <input type="number" className={masukan} aria-label="Peserta maksimum" value={x.maxPax ?? ""} placeholder="∞" onChange={(e) => ubah(i, { maxPax: e.target.value ? Number(e.target.value) : null })} disabled={!boleh} />
            <KolomRupiah nilai={x.harga ?? null} kosongBoleh placeholder="Tanya admin" ubah={(n) => ubah(i, { harga: n })} />
            {boleh && (
              <button className="grid size-10 place-items-center rounded-full text-redup hover:bg-bahaya-lembut hover:text-bahaya" onClick={() => setD(d.filter((_, j) => j !== i))} aria-label="Hapus baris">
                ×
              </button>
            )}
          </div>
        ))}
      </div>
      {boleh && (
        <div className="mt-4 flex gap-2">
          <Tombol onClick={simpan}>Simpan tabel</Tombol>
          <Tombol varian="garis" onClick={() => setD([...d, { label: "", minPax: 1, maxPax: null, harga: null }])}>
            Tambah baris
          </Tombol>
        </div>
      )}
    </Kartu>
  );
}

export default function Paket() {
  const { paket, akun, db, muat } = useData();
  const toast = useToast();
  const [form, setForm] = useState<Partial<PaketPrivate> | null>(null);
  const boleh = bolehProduk(akun.peran);
  async function hapus(p: PaketPrivate) {
    if (!confirm(`Hapus paket "${p.nama}"?`)) return;
    try {
      await api(`/api/paket/${p.id}`, { method: "DELETE" });
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }
  return (
    <div>
      <KepalaLayar
        judul="Paket & tarif private"
        ket="Contoh paket dan tabel harga yang tampil di halaman Private Trip. Harga akhir tiap rombongan ditulis di penawaran (laci pesanan)."
        aksi={boleh && db === "ok" ? <Tombol onClick={() => setForm({ aktif: true, satuan: "/orang" })}>Paket baru</Tombol> : undefined}
      />
      {db !== "ok" ? (
        <Kosong judul="Database belum tersambung" isi="Situs publik sementara memakai paket contoh." />
      ) : (
        <div className="grid gap-6">
          {paket.length === 0 ? (
            <Kosong judul="Belum ada paket" isi="Situs memakai paket contoh sampai paket pertama dibuat. Data contoh bisa diisi dari Produk open trip." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {paket.map((p) => (
                <Kartu key={p.id}>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-bold">{p.nama}</h2>
                    {!p.aktif && <Pil nada="merah">Disembunyikan</Pil>}
                  </div>
                  <p className="mt-1 text-sm text-redup">
                    {p.untuk} · {p.durasi}
                  </p>
                  <p className="mt-2 text-sm">{p.teks}</p>
                  <p className="mt-3 text-sm">
                    mulai <b className="angka text-navy-700">{rupiah(p.hargaDari)}</b> <span className="text-redup">{p.satuan}</span>
                  </p>
                  {boleh && (
                    <div className="mt-4 flex gap-2">
                      <Tombol kecil onClick={() => setForm(p)}>
                        Ubah
                      </Tombol>
                      <Tombol kecil varian="hantu" className="ml-auto text-bahaya!" onClick={() => hapus(p)}>
                        Hapus
                      </Tombol>
                    </div>
                  )}
                </Kartu>
              ))}
            </div>
          )}
          <TabelTarif />
        </div>
      )}
      {form && <FormPaket awal={form} tutup={() => setForm(null)} />}
    </div>
  );
}
