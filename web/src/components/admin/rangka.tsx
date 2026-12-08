"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { LABEL_PERAN, layarUntuk, type Layar } from "@/lib/peran";
import { useData } from "./data";
import { perluTindakan } from "./status";
import { cx } from "./ui";

export const LABEL_LAYAR: Record<Layar, string> = {
  ringkasan: "Ringkasan",
  jadwal: "Jadwal & manifest",
  pesanan: "Pesanan",
  private: "Private trip",
  tamu: "Tamu",
  trip: "Produk open trip",
  paket: "Paket & tarif private",
  keuangan: "Keuangan",
  laporan: "Laporan",
  website: "Website",
  pengguna: "Pengguna & peran",
  pengaturan: "Pengaturan",
};

const GRUP: { judul: string; layar: Layar[] }[] = [
  { judul: "", layar: ["ringkasan"] },
  { judul: "Operasional", layar: ["jadwal", "pesanan", "private", "tamu"] },
  { judul: "Produk", layar: ["trip", "paket"] },
  { judul: "Bisnis", layar: ["keuangan", "laporan"] },
  { judul: "Sistem", layar: ["website", "pengguna", "pengaturan"] },
];

export const IKON: Record<Layar, string> = {
  ringkasan: "M4 13h6V4H4zm10 7h6v-9h-6zM4 20h6v-4H4zm10-11h6V4h-6z",
  jadwal: "M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 13h3M8 16h6",
  pesanan: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  private: "M12 10.2V14M12 2v3M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6M19.4 20A11.6 11.6 0 0 0 21 14l-8.2-3.6a2 2 0 0 0-1.6 0L3 14a11.6 11.6 0 0 0 2.8 7.8",
  tamu: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM22 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8",
  trip: "M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",
  paket: "M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4zM7.5 7.5h.01",
  keuangan: "M3 7h18v10H3zM7 12h.01M17 12h.01M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  laporan: "M4 20V10M10 20V4M16 20v-8M22 20H2",
  website: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9M12 3C9.5 5.5 8.5 8.5 8.5 12s1 6.5 3.5 9",
  pengguna: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z",
  pengaturan:
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
};

export const Ikon = ({ d, className }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={cx("size-5 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

function Menu({ tutup }: { tutup?: () => void }) {
  const { akun, layar, keLayar, pesanan, pengaturan } = useData();
  const boleh = layarUntuk(akun.peran);
  const lencana = useMemo(() => {
    const baru = (j: "open" | "private") => pesanan.filter((p) => p.jenis === j && p.status === "baru").length;
    return { pesanan: baru("open"), private: baru("private") } as Partial<Record<Layar, number>>;
  }, [pesanan]);
  void pengaturan;
  return (
    <nav aria-label="Menu dashboard" className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
      {GRUP.map((g) => {
        const isi = g.layar.filter((l) => boleh.includes(l));
        if (!isi.length) return null;
        return (
          <div key={g.judul || "awal"}>
            {g.judul && <p className="mb-2 px-4 text-[11px] font-bold uppercase tracking-[0.16em] text-redup/80">{g.judul}</p>}
            <ul className="grid gap-1">
              {isi.map((l) => (
                <li key={l}>
                  <button
                    onClick={() => {
                      keLayar(l);
                      tutup?.();
                    }}
                    aria-current={layar === l ? "page" : undefined}
                    className={cx(
                      "flex w-full min-w-0 items-center gap-3 rounded-full px-4 py-2.5 text-left text-[15px] font-bold transition",
                      layar === l ? "bg-navy-700 text-white" : "text-tinta hover:bg-panel-lembut",
                    )}
                  >
                    <Ikon d={IKON[l]} className={layar === l ? "text-emas-300" : "text-redup"} />
                    <span className="min-w-0 flex-1 truncate">{LABEL_LAYAR[l]}</span>
                    {!!lencana[l] && <span className="angka grid min-w-6 place-items-center rounded-full bg-emas-500 px-1.5 text-xs font-bold text-navy-900">{lencana[l]}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

function Lonceng() {
  const { pesanan, pengaturan, bukaPesanan, akun } = useData();
  const [buka, setBuka] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setBuka(false);
    document.addEventListener("mousedown", k);
    return () => document.removeEventListener("mousedown", k);
  }, []);
  const perlu = useMemo(
    () =>
      pesanan
        .map((p) => ({ p, t: perluTindakan(p, pengaturan.pelunasanHari ?? 14) }))
        .filter((x): x is { p: typeof x.p; t: NonNullable<typeof x.t> } => !!x.t)
        .sort((a, b) => (a.p.mulai ?? "9999").localeCompare(b.p.mulai ?? "9999")),
    [pesanan, pengaturan.pelunasanHari],
  );
  if (akun.peran === "pemandu") return null;
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setBuka(!buka)} aria-expanded={buka} aria-label={`Perlu tindakan: ${perlu.length}`} className="relative grid size-11 place-items-center rounded-full bg-panel-latar text-tinta hover:bg-panel-lembut">
        <Ikon d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" />
        {perlu.length > 0 && <span className="angka absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-bahaya px-1 text-[11px] font-bold text-white">{perlu.length}</span>}
      </button>
      {buka && (
        <div className="absolute right-0 top-13 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-3xl bg-white p-3 shadow-besar ring-1 ring-panel-garis">
          <p className="px-2 py-1 text-sm font-bold">Perlu tindakan</p>
          {perlu.length === 0 ? (
            <p className="px-2 py-3 text-sm text-redup">Semua pesanan sudah ditindaklanjuti.</p>
          ) : (
            <ul className="max-h-96 overflow-y-auto">
              {perlu.map(({ p, t }) => (
                <li key={p.id}>
                  <button
                    className="w-full rounded-2xl px-2 py-2 text-left hover:bg-panel-latar"
                    onClick={() => {
                      setBuka(false);
                      bukaPesanan(p.id);
                    }}
                  >
                    <span className="block text-xs font-bold text-emas-700">{t.label}</span>
                    <span className="block truncate text-sm font-bold">{p.nama}</span>
                    <span className="block truncate text-xs text-redup">
                      {p.kode} · {p.judul || "Private trip"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function MenuAkun() {
  const { akun } = useData();
  const [buka, setBuka] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setBuka(false);
    document.addEventListener("mousedown", k);
    return () => document.removeEventListener("mousedown", k);
  }, []);
  async function keluar() {
    await fetch("/api/keluar", { method: "POST" });
    window.location.reload();
  }
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setBuka(!buka)} aria-expanded={buka} className="flex items-center gap-2 rounded-full bg-panel-latar py-1.5 pl-1.5 pr-3 hover:bg-panel-lembut">
        <span className="grid size-8 place-items-center rounded-full bg-navy-700 text-sm font-bold text-emas-300">{akun.nama.slice(0, 1).toUpperCase()}</span>
        <span className="hidden text-left leading-tight sm:block">
          <span className="block max-w-36 truncate text-sm font-bold">{akun.nama}</span>
          <span className="block text-xs text-redup">{LABEL_PERAN[akun.peran]}</span>
        </span>
      </button>
      {buka && (
        <div className="absolute right-0 top-13 z-40 w-60 rounded-3xl bg-white p-2 shadow-besar ring-1 ring-panel-garis">
          <p className="truncate px-3 pb-2 pt-1 text-xs text-redup">{akun.email}</p>
          <a href="#akun-saya" onClick={() => setBuka(false)} className="block rounded-2xl px-3 py-2 text-sm font-bold hover:bg-panel-latar">
            Ganti kata sandi
          </a>
          <a href="/" target="_blank" className="block rounded-2xl px-3 py-2 text-sm font-bold hover:bg-panel-latar">
            Buka situs publik
          </a>
          <button onClick={keluar} className="block w-full rounded-2xl px-3 py-2 text-left text-sm font-bold text-bahaya hover:bg-bahaya-lembut">
            Keluar
          </button>
        </div>
      )}
    </div>
  );
}

function KotakCari() {
  const { cari, setCari, keLayar, layar, akun } = useData();
  if (!layarUntuk(akun.peran).includes("pesanan")) return null;
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (layar !== "pesanan") keLayar("pesanan");
      }}
      className="relative"
    >
      <Ikon d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" className="absolute left-4 top-1/2 -translate-y-1/2 text-redup" />
      <input
        value={cari}
        onChange={(e) => {
          setCari(e.target.value);
          if (e.target.value && layar !== "pesanan" && layar !== "private" && layar !== "tamu") keLayar("pesanan");
        }}
        placeholder="Cari nama, kode, atau telepon"
        aria-label="Cari pesanan"
        className="w-full rounded-full bg-panel-latar py-3 pl-11 pr-4 text-sm outline-none ring-navy-700/20 focus:bg-white focus:ring-2"
      />
    </form>
  );
}

export function Rangka({ children }: { children: ReactNode }) {
  const [lembar, setLembar] = useState(false);
  const { db, akun, keLayar } = useData();
  return (
    <div className="min-h-svh bg-panel-latar text-tinta">
      <header className="tanpa-cetak sticky top-0 z-30 bg-white shadow-panel">
        <div className="mx-auto flex h-[4.5rem] max-w-[100rem] items-center gap-3 px-4 sm:px-6">
          <button className="grid size-11 place-items-center rounded-full bg-panel-latar lg:hidden" onClick={() => setLembar(true)} aria-label="Buka menu">
            <Ikon d="M4 7h16M4 12h16M4 17h16" />
          </button>
          <a href="#ringkasan" className="flex shrink-0 items-center gap-3" aria-label="Uwais Raja Ampat Trip — ringkasan">
            <img src="/brand/uwais-logo-utama-240.webp" alt="Uwais Raja Ampat Trip" width={240} height={225} className="h-14 w-auto" />
            <span className="hidden border-l border-panel-garis pl-3 text-[11px] font-bold uppercase tracking-[0.2em] text-emas-700 xl:block">Dashboard trip</span>
          </a>
          <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3">
            <div className="hidden min-w-0 max-w-md flex-1 md:block">
              <KotakCari />
            </div>
            <Lonceng />
            <MenuAkun />
          </div>
        </div>
        {db !== "ok" && akun.peran !== "pemandu" && (
          <div className="border-t border-waspada/20 bg-waspada-lembut px-4 py-2 text-center text-sm font-bold text-waspada sm:px-6">
            {db === "tidak-diisi" ? "Database belum diatur — pesanan dan produk belum bisa disimpan. " : "Database tidak bisa dihubungi. "}
            {["developer", "pemilik"].includes(akun.peran) && (
              <button className="underline underline-offset-2" onClick={() => keLayar("pengaturan")}>
                Lihat diagnosis
              </button>
            )}
          </div>
        )}
      </header>
      <div className="mx-auto flex max-w-[100rem] gap-6 px-4 sm:px-6">
        <aside className="tanpa-cetak sticky top-[4.5rem] hidden h-[calc(100svh-4.5rem)] w-[16.5rem] shrink-0 flex-col gap-6 overflow-y-auto overflow-x-hidden py-6 pr-3 [scrollbar-width:thin] lg:flex">
          <Menu />
        </aside>
        <main className="min-w-0 flex-1 py-6 pb-24">{children}</main>
      </div>
      {lembar && (
        <div className="fixed inset-0 z-50 bg-navy-900/40 lg:hidden" onMouseDown={(e) => e.target === e.currentTarget && setLembar(false)}>
          <div className="absolute inset-x-0 bottom-0 max-h-[88svh] overflow-y-auto overflow-x-hidden rounded-t-3xl bg-white p-5 pb-8">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-bold">Menu</span>
              <button onClick={() => setLembar(false)} className="grid size-10 place-items-center rounded-full text-xl hover:bg-panel-lembut" aria-label="Tutup menu">
                ×
              </button>
            </div>
            <div className="mb-5 md:hidden">
              <KotakCari />
            </div>
            <Menu tutup={() => setLembar(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
