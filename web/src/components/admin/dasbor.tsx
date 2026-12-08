"use client";

import { useEffect, useState } from "react";

import type { Layar } from "@/lib/peran";
import { api, pesanGalat } from "./api";
import { PenyediaData, useData, type AkunSaya } from "./data";
import FormPesanan from "./form-pesanan";
import LaciJadwal from "./laci-jadwal";
import LaciPesanan from "./laci-pesanan";
import { Rangka } from "./rangka";
import { Bidang, masukan, Modal, PenyediaToast, Tombol, useToast } from "./ui";
import Jadwal from "./layar/jadwal";
import Keuangan from "./layar/keuangan";
import Laporan from "./layar/laporan";
import Paket from "./layar/paket";
import Pengaturan from "./layar/pengaturan";
import Pengguna from "./layar/pengguna";
import DaftarPesanan from "./layar/pesanan";
import Private from "./layar/private";
import Ringkasan from "./layar/ringkasan";
import Tamu from "./layar/tamu";
import ProdukTrip from "./layar/trip";
import Website from "./layar/website";

function GantiSandi() {
  const toast = useToast();
  const [buka, setBuka] = useState(false);
  const [f, setF] = useState({ lama: "", baru: "" });
  useEffect(() => {
    const cek = () => {
      if (window.location.hash === "#akun-saya") {
        setBuka(true);
        history.replaceState(null, "", window.location.pathname + "#ringkasan");
      }
    };
    cek();
    window.addEventListener("hashchange", cek);
    return () => window.removeEventListener("hashchange", cek);
  }, []);
  async function simpan() {
    try {
      await api("/api/saya", { method: "PATCH", body: f });
      toast("Kata sandi diganti. Silakan masuk lagi.");
      setTimeout(() => window.location.reload(), 1200);
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }
  return (
    <Modal
      judul="Ganti kata sandi"
      buka={buka}
      tutup={() => setBuka(false)}
      lebar="max-w-md"
      kaki={
        <>
          <Tombol varian="garis" onClick={() => setBuka(false)}>
            Batal
          </Tombol>
          <Tombol onClick={simpan}>Simpan</Tombol>
        </>
      }
    >
      <div className="grid gap-4">
        <Bidang label="Kata sandi sekarang">
          <input className={masukan} type="password" autoComplete="current-password" value={f.lama} onChange={(e) => setF({ ...f, lama: e.target.value })} />
        </Bidang>
        <Bidang label="Kata sandi baru" ket="Minimal 10 karakter. Semua perangkat lain akan keluar.">
          <input className={masukan} type="password" autoComplete="new-password" value={f.baru} onChange={(e) => setF({ ...f, baru: e.target.value })} />
        </Bidang>
      </div>
    </Modal>
  );
}

function Isi() {
  const { layar, memuat, galatMuat, muat } = useData();
  const LAYAR: Record<Layar, React.ReactNode> = {
    ringkasan: <Ringkasan />,
    jadwal: <Jadwal />,
    pesanan: <DaftarPesanan />,
    private: <Private />,
    tamu: <Tamu />,
    trip: <ProdukTrip />,
    paket: <Paket />,
    keuangan: <Keuangan />,
    laporan: <Laporan />,
    website: <Website />,
    pengguna: <Pengguna />,
    pengaturan: <Pengaturan />,
  };
  return (
    <Rangka>
      {galatMuat && (
        <p role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-bahaya-lembut px-4 py-3 text-sm font-bold text-bahaya">
          Data tidak termuat: {galatMuat}
          <button className="underline" onClick={() => void muat()}>
            Coba lagi
          </button>
        </p>
      )}
      {memuat ? <p className="py-20 text-center text-sm text-redup">Memuat dashboard…</p> : LAYAR[layar]}
      <LaciPesanan />
      <LaciJadwal />
      <FormPesanan />
      <GantiSandi />
    </Rangka>
  );
}

export default function Dasbor({ akun }: { akun: AkunSaya }) {
  return (
    <PenyediaToast>
      <PenyediaData akun={akun}>
        <Isi />
      </PenyediaData>
    </PenyediaToast>
  );
}
