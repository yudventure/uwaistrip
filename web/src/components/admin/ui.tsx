"use client";

import { cloneElement, createContext, isValidElement, useCallback, useContext, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from "react";

import { Pilih, type ButirPilih, type PropPilih } from "../pilih";

export const cx = (...k: (string | false | null | undefined)[]) => k.filter(Boolean).join(" ");

export function Kartu({ children, className, judul, aksi, ket }: { children: ReactNode; className?: string; judul?: ReactNode; aksi?: ReactNode; ket?: ReactNode }) {
  return (
    <section className={cx("min-w-0 rounded-3xl bg-white p-5 shadow-panel ring-1 ring-panel-garis sm:p-6", className)}>
      {(judul || aksi) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {judul && <h2 className="text-[17px] font-bold text-tinta">{judul}</h2>}
            {ket && <p className="mt-1 text-sm text-redup">{ket}</p>}
          </div>
          {aksi && <div className="flex flex-wrap gap-2">{aksi}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export const Label = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cx("block text-[11px] font-bold uppercase tracking-[0.16em] text-emas-700", className)}>{children}</span>
);

/** Judul layar: judul besar Cinzel + keterangan + aksi. */
export function KepalaLayar({ judul, ket, aksi }: { judul: string; ket?: ReactNode; aksi?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="judul-display text-[26px] leading-tight text-navy-700 sm:text-3xl">{judul}</h1>
        {ket && <p className="mt-1.5 max-w-2xl text-sm text-redup">{ket}</p>}
      </div>
      {aksi && <div className="flex flex-wrap gap-2">{aksi}</div>}
    </div>
  );
}

type Varian = "utama" | "garis" | "hantu" | "bahaya" | "emas" | "wa";
const VARIAN: Record<Varian, string> = {
  utama: "bg-navy-700 text-white hover:bg-navy-900",
  emas: "bg-emas-500 text-navy-900 hover:bg-emas-300",
  garis: "bg-white text-tinta ring-1 ring-panel-garis hover:ring-navy-700/40",
  hantu: "text-tinta hover:bg-panel-lembut",
  bahaya: "bg-bahaya text-white hover:brightness-110",
  wa: "bg-wa text-white hover:brightness-110",
};

type PropTombol = React.ButtonHTMLAttributes<HTMLButtonElement> & { varian?: Varian; kecil?: boolean };
export function Tombol({ varian = "utama", kecil, className, ...p }: PropTombol) {
  return (
    <button
      type="button"
      {...p}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-full font-bold transition disabled:cursor-not-allowed disabled:opacity-50",
        kecil ? "min-h-8 px-3.5 py-1.5 text-[13px]" : "min-h-10 px-5 py-2.5 text-sm",
        VARIAN[varian],
        className,
      )}
    />
  );
}
export function TautanTombol({ varian = "garis", kecil, className, ...p }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { varian?: Varian; kecil?: boolean }) {
  return (
    <a
      {...p}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-full font-bold transition",
        kecil ? "min-h-8 px-3.5 py-1.5 text-[13px]" : "min-h-10 px-5 py-2.5 text-sm",
        VARIAN[varian],
        className,
      )}
    />
  );
}

export type Nada = "netral" | "hijau" | "kuning" | "merah" | "biru" | "emas" | "laguna";
const NADA: Record<Nada, string> = {
  netral: "bg-panel-lembut text-redup",
  hijau: "bg-sukses-lembut text-sukses",
  kuning: "bg-waspada-lembut text-waspada",
  merah: "bg-bahaya-lembut text-bahaya",
  biru: "bg-navy-700 text-white",
  emas: "bg-emas-100 text-emas-700",
  laguna: "bg-laguna-100 text-laguna-600",
};
export const Pil = ({ nada = "netral", children, className }: { nada?: Nada; children: ReactNode; className?: string }) => (
  <span className={cx("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold", NADA[nada], className)}>{children}</span>
);

export const masukan =
  "w-full min-w-0 rounded-xl border border-panel-garis bg-white px-3.5 py-2.5 text-[15px] text-tinta outline-none transition placeholder:text-redup/60 focus:border-navy-700 focus:ring-2 focus:ring-navy-700/10 disabled:bg-panel-latar";

/** Dropdown panel admin: bentuknya sama dengan isian lain, daftarnya bergaya brand (navy + emas). */
export function Pilihan<T extends string = string>({ className, ...p }: Omit<PropPilih<T>, "nada">) {
  return <Pilih nada="navy" {...p} className={cx(masukan, "data-[buka]:border-navy-700 data-[buka]:ring-2 data-[buka]:ring-navy-700/10", className)} />;
}
/** Butir dropdown dari peta { nilai: label } (mis. LABEL_SUMBER). */
export const butirDari = <T extends string>(peta: Record<T, string>): ButirPilih<T>[] => (Object.entries(peta) as [T, string][]).map(([nilai, label]) => ({ nilai, label }));

/** Satu isian berlabel. Label dan keterangan dihubungkan lewat id. */
export function Bidang({ label, ket, children, className }: { label: string; ket?: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  const idKet = `${id}-ket`;
  const isian = isValidElement(children)
    ? cloneElement(children as ReactElement<{ id?: string; "aria-describedby"?: string }>, { id: (children.props as { id?: string }).id ?? id, ...(ket ? { "aria-describedby": idKet } : {}) })
    : children;
  return (
    <div className={cx("grid min-w-0 content-start gap-1.5", className)}>
      <label htmlFor={id} className="text-[13px] font-bold text-tinta">
        {label}
      </label>
      {isian}
      {ket && (
        <span id={idKet} className="text-xs text-redup">
          {ket}
        </span>
      )}
    </div>
  );
}

/** Isian rupiah: angka biasa, ditampilkan dengan pemisah ribuan. */
export function KolomRupiah({ nilai, ubah, id, kosongBoleh, placeholder }: { nilai: number | null; ubah: (n: number | null) => void; id?: string; kosongBoleh?: boolean; placeholder?: string }) {
  const [teks, setTeks] = useState(nilai == null ? "" : new Intl.NumberFormat("id-ID").format(nilai));
  useEffect(() => {
    setTeks(nilai == null ? "" : new Intl.NumberFormat("id-ID").format(nilai));
  }, [nilai]);
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-redup">Rp</span>
      <input
        id={id}
        inputMode="numeric"
        className={cx(masukan, "angka pl-10")}
        value={teks}
        placeholder={placeholder}
        onChange={(e) => {
          const d = e.target.value.replace(/\D/g, "");
          setTeks(d ? new Intl.NumberFormat("id-ID").format(Number(d)) : "");
          ubah(d ? Number(d) : kosongBoleh ? null : 0);
        }}
      />
    </div>
  );
}

export function Modal({ judul, buka, tutup, children, lebar = "max-w-xl", kaki }: { judul: ReactNode; buka: boolean; tutup: () => void; children: ReactNode; lebar?: string; kaki?: ReactNode }) {
  const idJudul = useId();
  useEffect(() => {
    if (!buka) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && tutup();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [buka, tutup]);
  if (!buka) return null;
  return (
    <div className="tanpa-cetak fixed inset-0 z-50 flex items-end justify-center bg-navy-900/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && tutup()}>
      <div role="dialog" aria-modal="true" aria-labelledby={idJudul} className={cx("flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-besar sm:rounded-3xl", lebar)}>
        <div className="flex items-center justify-between gap-3 border-b border-panel-garis px-5 py-4 sm:px-6">
          <h2 id={idJudul} className="text-lg font-bold text-tinta">
            {judul}
          </h2>
          <button onClick={tutup} aria-label="Tutup" className="grid size-9 place-items-center rounded-full text-xl text-redup hover:bg-panel-lembut">
            ×
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {kaki && <div className="flex flex-wrap justify-end gap-2 border-t border-panel-garis px-5 py-4 sm:px-6">{kaki}</div>}
      </div>
    </div>
  );
}

/** Laci dari kanan untuk detail pesanan/jadwal. */
export function Laci({ judul, sub, buka, tutup, children, kaki }: { judul: ReactNode; sub?: ReactNode; buka: boolean; tutup: () => void; children: ReactNode; kaki?: ReactNode }) {
  const idJudul = useId();
  useEffect(() => {
    if (!buka) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && tutup();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [buka, tutup]);
  if (!buka) return null;
  return (
    <div className="tanpa-cetak fixed inset-0 z-40 bg-navy-900/35" onMouseDown={(e) => e.target === e.currentTarget && tutup()}>
      <aside role="dialog" aria-modal="true" aria-labelledby={idJudul} className="absolute inset-y-0 right-0 flex w-full max-w-2xl flex-col bg-panel-latar shadow-besar">
        <div className="flex items-start justify-between gap-3 border-b border-panel-garis bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id={idJudul} className="truncate text-lg font-bold text-tinta">
              {judul}
            </h2>
            {sub && <div className="mt-1 text-sm text-redup">{sub}</div>}
          </div>
          <button onClick={tutup} aria-label="Tutup" className="grid size-10 shrink-0 place-items-center rounded-full text-2xl text-redup hover:bg-panel-lembut">
            ×
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">{children}</div>
        {kaki && <div className="flex flex-wrap gap-2 border-t border-panel-garis bg-white px-5 py-3 sm:px-6">{kaki}</div>}
      </aside>
    </div>
  );
}

/* Toast */
const KonteksToast = createContext<(pesan: string, nada?: "biasa" | "galat") => void>(() => {});
export const useToast = () => useContext(KonteksToast);
export function PenyediaToast({ children }: { children: ReactNode }) {
  const [t, setT] = useState<{ pesan: string; nada: "biasa" | "galat"; id: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tampil = useCallback((pesan: string, nada: "biasa" | "galat" = "biasa") => {
    if (timer.current) clearTimeout(timer.current);
    setT({ pesan, nada, id: Date.now() });
    timer.current = setTimeout(() => setT(null), nada === "galat" ? 6000 : 2800);
  }, []);
  return (
    <KonteksToast.Provider value={tampil}>
      {children}
      <div aria-live="polite" className="tanpa-cetak pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex justify-center px-4">
        {t && (
          <div key={t.id} className={cx("pointer-events-auto max-w-md rounded-2xl px-5 py-3 text-sm font-bold text-white shadow-besar", t.nada === "galat" ? "bg-bahaya" : "bg-navy-900")}>
            {t.pesan}
          </div>
        )}
      </div>
    </KonteksToast.Provider>
  );
}

export function Kosong({ judul, isi, aksi }: { judul: string; isi?: ReactNode; aksi?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-panel-garis bg-panel-latar/60 px-5 py-10 text-center">
      <p className="font-bold text-tinta">{judul}</p>
      {isi && <p className="mx-auto mt-1 max-w-md text-sm text-redup">{isi}</p>}
      {aksi && <div className="mt-4 flex justify-center">{aksi}</div>}
    </div>
  );
}

/** Kartu angka di ringkasan. */
export function Angka({ label, nilai, ket, nada }: { label: string; nilai: ReactNode; ket?: ReactNode; nada?: "emas" | "biru" }) {
  return (
    <div className={cx("min-w-0 rounded-3xl p-5 shadow-panel ring-1", nada === "biru" ? "bg-navy-700 text-white ring-navy-700" : "bg-white ring-panel-garis")}>
      <p className={cx("text-[11px] font-bold uppercase tracking-[0.16em]", nada === "biru" ? "text-emas-300" : "text-emas-700")}>{label}</p>
      <p className="angka mt-2 truncate text-2xl font-extrabold sm:text-[28px]">{nilai}</p>
      {ket && <p className={cx("mt-1 text-sm", nada === "biru" ? "text-di-navy" : "text-redup")}>{ket}</p>}
    </div>
  );
}

/** Bilah keterisian kursi. */
export function BilahKursi({ terisi, ditahan, kuota }: { terisi: number; ditahan: number; kuota: number }) {
  const p = (n: number) => `${Math.min(100, (n / Math.max(1, kuota)) * 100)}%`;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-panel-lembut" aria-hidden="true">
      <div className="flex h-full">
        <span className="h-full bg-navy-700" style={{ width: p(terisi) }} />
        <span className="h-full bg-emas-300" style={{ width: p(Math.min(ditahan, Math.max(0, kuota - terisi))) }} />
      </div>
    </div>
  );
}

export function Tab<T extends string>({ pilihan, nilai, ubah, label }: { pilihan: { id: T; label: ReactNode }[]; nilai: T; ubah: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1 ring-1 ring-panel-garis">
      {pilihan.map((p) => (
        <button
          key={p.id}
          role="tab"
          aria-selected={nilai === p.id}
          onClick={() => ubah(p.id)}
          className={cx("whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition", nilai === p.id ? "bg-navy-700 text-white" : "text-redup hover:text-tinta")}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
