"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { layarUntuk, type Layar, type Peran } from "@/lib/peran";
import type { Keberangkatan, PaketPrivate, Pembayaran, Pengaturan, Pengeluaran, Pesanan, Peserta, TarifPrivate, Trip } from "@/lib/tipe";
import { api, pesanGalat } from "./api";

export type AkunSaya = { email: string; nama: string; peran: Peran };
export type StatusDb = "ok" | "tidak-diisi" | "gagal";

export type Data = {
  db: StatusDb;
  smtp: boolean;
  pengaturan: Pengaturan;
  trip: Trip[];
  jadwal: Keberangkatan[];
  paket: PaketPrivate[];
  tarif: TarifPrivate[];
  pesanan: Pesanan[];
  bayar: Pembayaran[];
  peserta: Peserta[];
  biaya: Pengeluaran[];
};

export type AwalPesanan = { jenis?: "open" | "private"; keberangkatanId?: string; paketId?: string };

type Konteks = Data & {
  akun: AkunSaya;
  memuat: boolean;
  galatMuat: string;
  muat: () => Promise<void>;
  layar: Layar;
  keLayar: (l: Layar) => void;
  cari: string;
  setCari: (v: string) => void;
  trip1: (id: string | null | undefined) => Trip | undefined;
  jadwal1: (id: string | null | undefined) => Keberangkatan | undefined;
  pesertaDari: (pesananId: string) => Peserta[];
  bayarDari: (pesananId: string) => Pembayaran[];
  pesananJadwal: (jadwalId: string) => Pesanan[];
  idPesanan: string | null;
  bukaPesanan: (id: string | null) => void;
  idJadwal: string | null;
  bukaJadwal: (id: string | null) => void;
  formPesanan: AwalPesanan | null;
  bukaFormPesanan: (awal: AwalPesanan | null) => void;
};

const K = createContext<Konteks | null>(null);
export const useData = () => {
  const k = useContext(K);
  if (!k) throw new Error("useData di luar PenyediaData");
  return k;
};

const KOSONG: Data = {
  db: "tidak-diisi",
  smtp: false,
  pengaturan: {} as Pengaturan,
  trip: [],
  jadwal: [],
  paket: [],
  tarif: [],
  pesanan: [],
  bayar: [],
  peserta: [],
  biaya: [],
};

function layarDariHash(boleh: Layar[]): Layar {
  if (typeof window === "undefined") return "ringkasan";
  const h = window.location.hash.replace(/^#/, "").split("/")[0] as Layar;
  return boleh.includes(h) ? h : "ringkasan";
}

export function PenyediaData({ akun, children }: { akun: AkunSaya; children: ReactNode }) {
  const boleh = useMemo(() => layarUntuk(akun.peran), [akun.peran]);
  const [d, setD] = useState<Data>(KOSONG);
  const [memuat, setMemuat] = useState(true);
  const [galatMuat, setGalatMuat] = useState("");
  const [layar, setLayar] = useState<Layar>("ringkasan");
  const [cari, setCari] = useState("");
  const [idPesanan, setIdPesanan] = useState<string | null>(null);
  const [idJadwal, setIdJadwal] = useState<string | null>(null);
  const [formPesanan, setFormPesanan] = useState<AwalPesanan | null>(null);

  const muat = useCallback(async () => {
    try {
      const x = await api<Data>("/api/data");
      setD(x);
      setGalatMuat("");
    } catch (e) {
      setGalatMuat(pesanGalat(e));
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muat();
    const t = setInterval(() => document.visibilityState === "visible" && void muat(), 60000);
    return () => clearInterval(t);
  }, [muat]);

  useEffect(() => {
    const baca = () => setLayar(layarDariHash(boleh));
    baca();
    window.addEventListener("hashchange", baca);
    return () => window.removeEventListener("hashchange", baca);
  }, [boleh]);

  const keLayar = useCallback(
    (l: Layar) => {
      if (!boleh.includes(l)) return;
      window.location.hash = l;
      setLayar(l);
      window.scrollTo({ top: 0 });
    },
    [boleh],
  );

  const indeks = useMemo(() => {
    const trip = new Map(d.trip.map((t) => [t.id, t]));
    const jadwal = new Map(d.jadwal.map((j) => [j.id, j]));
    const peserta = new Map<string, Peserta[]>();
    for (const p of d.peserta) peserta.set(p.pesananId, [...(peserta.get(p.pesananId) ?? []), p]);
    const bayar = new Map<string, Pembayaran[]>();
    for (const b of d.bayar) bayar.set(b.pesananId, [...(bayar.get(b.pesananId) ?? []), b]);
    const perJadwal = new Map<string, Pesanan[]>();
    for (const p of d.pesanan) if (p.keberangkatanId) perJadwal.set(p.keberangkatanId, [...(perJadwal.get(p.keberangkatanId) ?? []), p]);
    return { trip, jadwal, peserta, bayar, perJadwal };
  }, [d]);

  const nilai: Konteks = {
    ...d,
    akun,
    memuat,
    galatMuat,
    muat,
    layar,
    keLayar,
    cari,
    setCari,
    trip1: (id) => (id ? indeks.trip.get(id) : undefined),
    jadwal1: (id) => (id ? indeks.jadwal.get(id) : undefined),
    pesertaDari: (id) => indeks.peserta.get(id) ?? [],
    bayarDari: (id) => indeks.bayar.get(id) ?? [],
    pesananJadwal: (id) => indeks.perJadwal.get(id) ?? [],
    idPesanan,
    bukaPesanan: setIdPesanan,
    idJadwal,
    bukaJadwal: setIdJadwal,
    formPesanan,
    bukaFormPesanan: setFormPesanan,
  };
  return <K.Provider value={nilai}>{children}</K.Provider>;
}
