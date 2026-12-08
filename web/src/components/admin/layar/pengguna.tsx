"use client";

import { useCallback, useEffect, useState } from "react";

import { tanggal } from "@/lib/format";
import { KET_PERAN, LABEL_PERAN, PERAN, type Peran } from "@/lib/peran";
import { api, pesanGalat } from "../api";
import { useData } from "../data";
import { Bidang, Kartu, KepalaLayar, masukan, Modal, Pil, Tombol, useToast } from "../ui";

type AkunTim = { email: string; nama: string; peran: Peran; aktif: boolean; dibuat: string; terakhirMasuk?: string };

function FormAkun({ awal, tutup, selesai }: { awal: Partial<AkunTim> & { baru?: boolean }; tutup: () => void; selesai: () => void }) {
  const { akun } = useData();
  const toast = useToast();
  const [f, setF] = useState({ email: awal.email ?? "", nama: awal.nama ?? "", peran: awal.peran ?? ("admin" as Peran), sandi: "" });
  const pilihan = PERAN.filter((p) => p !== "developer" || akun.peran === "developer");
  async function simpan() {
    try {
      if (awal.baru) await api("/api/pengguna", { body: f });
      else await api("/api/pengguna", { method: "PATCH", body: { email: f.email, nama: f.nama, peran: f.peran, ...(f.sandi ? { sandi: f.sandi } : {}) } });
      toast(awal.baru ? "Akun dibuat. Berikan email dan kata sandi awal ke orangnya." : "Akun diperbarui.");
      tutup();
      selesai();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }
  return (
    <Modal
      buka
      tutup={tutup}
      judul={awal.baru ? "Tambah anggota tim" : `Ubah akun ${awal.nama}`}
      kaki={
        <>
          <Tombol varian="garis" onClick={tutup}>
            Batal
          </Tombol>
          <Tombol onClick={simpan}>Simpan</Tombol>
        </>
      }
    >
      <div className="grid gap-3">
        <Bidang label="Nama">
          <input className={masukan} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} />
        </Bidang>
        <Bidang label="Email (untuk masuk)">
          <input type="email" className={masukan} value={f.email} disabled={!awal.baru} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </Bidang>
        <fieldset className="grid gap-2">
          <legend className="mb-1 text-[13px] font-bold">Peran</legend>
          {pilihan.map((p) => (
            <label key={p} className={`flex cursor-pointer gap-3 rounded-2xl p-3 ring-1 ${f.peran === p ? "bg-emas-100/60 ring-emas-500" : "ring-panel-garis"}`}>
              <input type="radio" name="peran" className="mt-1 accent-navy-700" checked={f.peran === p} onChange={() => setF({ ...f, peran: p })} />
              <span>
                <b className="block text-sm">{LABEL_PERAN[p]}</b>
                <span className="text-sm text-redup">{KET_PERAN[p]}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <Bidang label={awal.baru ? "Kata sandi awal" : "Atur ulang kata sandi (opsional)"} ket="Minimal 10 karakter. Minta orangnya menggantinya setelah masuk.">
          <input type="text" autoComplete="new-password" className={masukan} value={f.sandi} onChange={(e) => setF({ ...f, sandi: e.target.value })} />
        </Bidang>
      </div>
    </Modal>
  );
}

export default function Pengguna() {
  const { akun } = useData();
  const toast = useToast();
  const [daftar, setDaftar] = useState<AkunTim[] | null>(null);
  const [form, setForm] = useState<(Partial<AkunTim> & { baru?: boolean }) | null>(null);
  const muat = useCallback(async () => {
    try {
      setDaftar((await api<{ akun: AkunTim[] }>("/api/pengguna")).akun);
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }, [toast]);
  useEffect(() => {
    muat();
  }, [muat]);

  async function ubahAktif(a: AkunTim) {
    try {
      await api("/api/pengguna", { method: "PATCH", body: { email: a.email, aktif: !a.aktif } });
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }
  async function hapus(a: AkunTim) {
    if (!confirm(`Hapus akun ${a.nama}? Orang ini tidak bisa masuk lagi.`)) return;
    try {
      await api("/api/pengguna", { method: "DELETE", body: { email: a.email } });
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }

  return (
    <div>
      <KepalaLayar judul="Pengguna & peran" ket="Setiap anggota tim masuk dengan email dan kata sandinya sendiri. Peran menentukan menu yang terlihat." aksi={<Tombol onClick={() => setForm({ baru: true })}>Tambah anggota</Tombol>} />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <Kartu>
          {!daftar ? (
            <p className="text-sm text-redup">Memuat…</p>
          ) : (
            <ul className="divide-y divide-panel-garis">
              {daftar.map((a) => {
                const saya = a.email === akun.email;
                const terkunci = a.peran === "developer" && akun.peran !== "developer";
                return (
                  <li key={a.email} className="flex flex-wrap items-center gap-3 py-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-navy-700 font-bold text-white">{a.nama.slice(0, 1).toUpperCase()}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <b className="truncate">{a.nama}</b>
                        <Pil nada={a.peran === "pemilik" || a.peran === "developer" ? "biru" : "netral"}>{LABEL_PERAN[a.peran]}</Pil>
                        {!a.aktif && <Pil nada="merah">Nonaktif</Pil>}
                        {saya && <Pil nada="emas">Anda</Pil>}
                      </span>
                      <span className="block truncate text-sm text-redup">
                        {a.email} · {a.terakhirMasuk ? `terakhir masuk ${tanggal(a.terakhirMasuk.slice(0, 10))}` : "belum pernah masuk"}
                      </span>
                    </span>
                    {!terkunci && (
                      <span className="flex gap-1">
                        <Tombol kecil varian="garis" onClick={() => setForm(a)}>
                          Ubah
                        </Tombol>
                        {!saya && (
                          <>
                            <Tombol kecil varian="hantu" onClick={() => ubahAktif(a)}>
                              {a.aktif ? "Nonaktifkan" : "Aktifkan"}
                            </Tombol>
                            <Tombol kecil varian="hantu" className="text-bahaya!" onClick={() => hapus(a)}>
                              Hapus
                            </Tombol>
                          </>
                        )}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Kartu>
        <Kartu judul="Arti peran">
          <dl className="grid gap-3 text-sm">
            {PERAN.map((p) => (
              <div key={p}>
                <dt className="font-bold">{LABEL_PERAN[p]}</dt>
                <dd className="text-redup">{KET_PERAN[p]}</dd>
              </div>
            ))}
          </dl>
        </Kartu>
      </div>
      {form && <FormAkun awal={form} tutup={() => setForm(null)} selesai={muat} />}
    </div>
  );
}
