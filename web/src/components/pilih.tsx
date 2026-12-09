"use client";

import { Fragment, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const cx = (...k: (string | false | null | undefined)[]) => k.filter(Boolean).join(" ");

export type ButirPilih<T extends string = string> = {
  nilai: T;
  label: string;
  /** Teks di tombol kalau berbeda dari label di daftar (mis. "Jan 2027" untuk "Januari 2027"). */
  pendek?: string;
  /** Keterangan kecil di kanan butir (mis. "5 tanggal"). */
  ket?: string;
  /** Garis tipis sesudah butir ini (mis. sesudah "Semua bulan"). */
  garis?: boolean;
};

export type PropPilih<T extends string = string> = {
  nilai: T;
  ubah: (nilai: T) => void;
  pilihan: readonly ButirPilih<T>[];
  /** Warna aksen daftar: toska untuk situs publik, navy untuk panel admin. */
  nada?: "toska" | "navy";
  /** Kelas tombolnya (bentuk, ukuran, warna). Tata letak isi tombol sudah diurus di sini. */
  className?: string;
  /** Teks tombol kalau nilai tidak ada di daftar. */
  kosong?: string;
  /** Lebar terkecil daftar (px). Daftar tidak pernah lebih sempit dari tombolnya. */
  lebarMin?: number;
  id?: string;
  disabled?: boolean;
  "aria-label"?: string;
  "aria-describedby"?: string;
};

const NADA = {
  toska: { panel: "ring-toska-800/10", aktif: "bg-toska-100", terpilih: "font-semibold text-toska-700", centang: "text-toska-600", garis: "bg-garis" },
  navy: { panel: "ring-navy-900/10", aktif: "bg-panel-lembut", terpilih: "font-bold text-navy-700", centang: "text-emas-700", garis: "bg-panel-garis" },
} as const;

const TEPI = 12; // jarak terkecil daftar dari tepi layar
const JARAK = 6; // celah antara tombol dan daftar
const TINGGI_MAKS = 348; // daftar panjang berhenti di tengah butir, tanda masih bisa digulir

type Letak = { top: number; left: number; minWidth: number; maxWidth: number; maxHeight: number; arah: "bawah" | "atas" };

/**
 * Dropdown brand, pengganti <select> bawaan browser (yang daftarnya digambar sistem
 * operasi dan tidak bisa diberi gaya). Tombol + daftar melayang; daftar dipasang di <body>
 * supaya tidak terpotong kartu, laci, atau modal yang membungkusnya.
 *
 * Papan ketik mengikuti pola "select-only combobox": panah, Home/End, Enter/Spasi untuk
 * memilih, Esc untuk menutup, dan mengetik huruf untuk melompat ke butir berawalan itu.
 */
export function Pilih<T extends string = string>({ nilai, ubah, pilihan, nada = "toska", className, kosong = "Pilih", lebarMin = 176, id, disabled, ...aria }: PropPilih<T>) {
  const idPanel = useId();
  const tombol = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [buka, setBuka] = useState(false);
  const [aktif, setAktif] = useState(0);
  const [letak, setLetak] = useState<Letak | null>(null);
  const papan = useRef(false); // butir aktif terakhir digeser lewat papan ketik (bukan pointer)
  const ketikan = useRef({ teks: "", waktu: 0 });
  const n = NADA[nada];

  const iTerpilih = pilihan.findIndex((o) => o.nilai === nilai);
  const terpilih = iTerpilih >= 0 ? pilihan[iTerpilih] : null;

  const tutup = useCallback(() => {
    setBuka(false);
    setLetak(null);
  }, []);

  const bukaDi = (i?: number) => {
    papan.current = true;
    setAktif(i ?? Math.max(0, iTerpilih));
    setBuka(true);
  };

  const pilih = (i: number) => {
    const o = pilihan[i];
    if (!o) return;
    tutup();
    tombol.current?.focus();
    if (o.nilai !== nilai) ubah(o.nilai);
  };

  /** Menaruh daftar di bawah tombol; kalau ruangnya kurang dan di atas lebih lega, di atasnya. */
  const ukur = useCallback(() => {
    const t = tombol.current;
    const p = panel.current;
    if (!t || !p) return;
    const r = t.getBoundingClientRect();
    const lebarLayar = document.documentElement.clientWidth;
    const batas = Math.max(120, lebarLayar - TEPI * 2);
    const minWidth = Math.min(Math.max(r.width, lebarMin), batas);
    const maxWidth = Math.min(Math.max(minWidth, 440), batas);
    p.style.minWidth = `${minWidth}px`;
    p.style.maxWidth = `${maxWidth}px`;
    p.style.maxHeight = "none";
    const tinggi = Math.min(p.scrollHeight, TINGGI_MAKS);
    const lebar = p.offsetWidth;
    const ruangBawah = window.innerHeight - r.bottom - JARAK - TEPI;
    const ruangAtas = r.top - JARAK - TEPI;
    const keAtas = tinggi > ruangBawah && ruangAtas > ruangBawah;
    const maxHeight = Math.max(132, Math.min(TINGGI_MAKS, keAtas ? ruangAtas : ruangBawah));
    const tinggiJadi = Math.min(tinggi, maxHeight);
    let left = r.left;
    if (left + lebar > lebarLayar - TEPI) left = Math.max(r.right - lebar, lebarLayar - TEPI - lebar);
    left = Math.max(TEPI, Math.min(left, lebarLayar - TEPI - lebar));
    const top = keAtas ? r.top - JARAK - tinggiJadi : r.bottom + JARAK;
    p.style.maxHeight = `${maxHeight}px`;
    setLetak({ top: top + window.scrollY, left: left + window.scrollX, minWidth, maxWidth, maxHeight, arah: keAtas ? "atas" : "bawah" });
  }, [lebarMin]);

  useLayoutEffect(() => {
    if (buka) ukur();
  }, [buka, ukur, pilihan.length]);

  // Butir aktif selalu terlihat saat digeser dengan papan ketik (bukan saat disapu pointer).
  useLayoutEffect(() => {
    if (!buka || !letak || !papan.current) return;
    const p = panel.current;
    const el = p?.querySelector<HTMLElement>("[data-aktif]");
    if (!p || !el) return;
    const atas = el.offsetTop;
    const bawah = atas + el.offsetHeight;
    if (atas < p.scrollTop + 6) p.scrollTop = atas - 6;
    else if (bawah > p.scrollTop + p.clientHeight - 6) p.scrollTop = bawah - p.clientHeight + 6;
  }, [buka, aktif, letak]);

  useEffect(() => {
    if (!buka) return;
    const diDalam = (s: EventTarget | null) => s instanceof Node && (!!tombol.current?.contains(s) || !!panel.current?.contains(s));
    const tekan = (e: PointerEvent) => {
      if (!diDalam(e.target)) tutup();
    };
    const fokus = (e: FocusEvent) => {
      if (!diDalam(e.target)) tutup();
    };
    /* Daftar menempel di halaman, jadi ikut bergulir bersama tombolnya. Ditutup kalau
       tombolnya tertutup (mis. masuk ke balik kepala situs) atau wadah gulir di dalam
       halaman (isi laci, isi modal) yang memuat tombol itu digulir. */
    const gulir = (e: Event) => {
      const s = e.target;
      const t = tombol.current;
      if (!t || (s instanceof Node && panel.current?.contains(s))) return;
      if (s === document || s === document.documentElement || s === document.body) {
        const r = t.getBoundingClientRect();
        const di = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (!di || !t.contains(di)) tutup();
      } else if (s instanceof Node && s.contains(t)) tutup();
    };
    const lebarAwal = window.innerWidth;
    const ubahUkuran = () => {
      if (window.innerWidth !== lebarAwal) tutup();
    };
    document.addEventListener("pointerdown", tekan, true);
    document.addEventListener("focusin", fokus);
    document.addEventListener("scroll", gulir, true);
    window.addEventListener("resize", ubahUkuran);
    return () => {
      document.removeEventListener("pointerdown", tekan, true);
      document.removeEventListener("focusin", fokus);
      document.removeEventListener("scroll", gulir, true);
      window.removeEventListener("resize", ubahUkuran);
    };
  }, [buka, tutup]);

  /** Mengetik huruf: lompat ke butir yang labelnya berawalan ketikan (huruf yang sama diulang = butir berikutnya). */
  const cari = (huruf: string) => {
    const k = ketikan.current;
    const kini = Date.now();
    k.teks = kini - k.waktu > 700 ? huruf : k.teks + huruf;
    k.waktu = kini;
    const ulang = k.teks.length > 1 && [...k.teks].every((c) => c === k.teks[0]);
    const kata = (ulang ? k.teks[0] : k.teks).toLowerCase();
    const mulai = buka ? aktif + (ulang || k.teks.length === 1 ? 1 : 0) : 0;
    for (let j = 0; j < pilihan.length; j++) {
      const i = (mulai + j) % pilihan.length;
      if (pilihan[i].label.toLowerCase().startsWith(kata)) return i;
    }
    return -1;
  };

  const tombolTekan = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || e.altKey || e.ctrlKey || e.metaKey) return;
    const akhir = pilihan.length - 1;
    const huruf = e.key.length === 1 && e.key !== " ";
    if (!buka) {
      if (["ArrowDown", "ArrowUp", "Enter", " ", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        bukaDi(e.key === "Home" ? 0 : e.key === "End" ? akhir : undefined);
      } else if (huruf) {
        const i = cari(e.key);
        if (i >= 0) bukaDi(i);
      }
      return;
    }
    const geser = (i: number) => {
      e.preventDefault();
      papan.current = true;
      setAktif(Math.max(0, Math.min(akhir, i)));
    };
    switch (e.key) {
      case "ArrowDown":
        return geser(aktif + 1);
      case "ArrowUp":
        return geser(aktif - 1);
      case "PageDown":
        return geser(aktif + 7);
      case "PageUp":
        return geser(aktif - 7);
      case "Home":
        return geser(0);
      case "End":
        return geser(akhir);
      case "Enter":
      case " ":
        e.preventDefault();
        return pilih(aktif);
      case "Escape":
        // Berhenti di sini supaya laci atau modal yang membungkusnya tidak ikut tertutup.
        e.preventDefault();
        e.stopPropagation();
        return tutup();
      case "Tab":
        return tutup();
      default:
        if (huruf) {
          const i = cari(e.key);
          if (i >= 0) geser(i);
        }
    }
  };

  return (
    <>
      <button
        ref={tombol}
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={buka}
        aria-controls={buka ? idPanel : undefined}
        aria-activedescendant={buka ? `${idPanel}-${aktif}` : undefined}
        aria-label={aria["aria-label"]}
        aria-describedby={aria["aria-describedby"]}
        disabled={disabled}
        data-buka={buka || undefined}
        className={cx("inline-flex items-center justify-between gap-2 text-left", className)}
        onClick={() => {
          // Safari tidak memfokuskan tombol saat diklik; papan ketik butuh fokus di sini.
          tombol.current?.focus();
          if (buka) tutup();
          else bukaDi();
        }}
        onKeyDown={tombolTekan}
        onKeyUp={(e) => e.key === " " && e.preventDefault()}
      >
        <span className={cx("min-w-0 truncate", !terpilih && "text-redup")}>{terpilih ? (terpilih.pendek ?? terpilih.label) : kosong}</span>
        <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cx("shrink-0 opacity-70 transition-transform duration-200", buka && "rotate-180")}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {buka &&
        createPortal(
          <div
            ref={panel}
            id={idPanel}
            role="listbox"
            aria-label={aria["aria-label"]}
            data-arah={letak?.arah ?? "bawah"}
            className={cx("pilih-panel tanpa-cetak absolute z-[70] overflow-y-auto overscroll-contain rounded-2xl bg-white p-1.5 font-sans text-tinta shadow-melayang ring-1", n.panel)}
            style={letak ? { top: letak.top, left: letak.left, minWidth: letak.minWidth, maxWidth: letak.maxWidth, maxHeight: letak.maxHeight } : { top: 0, left: 0, visibility: "hidden" }}
            // Fokus tetap di tombol waktu butir diklik.
            onMouseDown={(e) => e.preventDefault()}
          >
            {pilihan.map((o, i) => {
              const dipilih = o.nilai === nilai;
              return (
                <Fragment key={`${i}-${o.nilai}`}>
                  <div
                    id={`${idPanel}-${i}`}
                    role="option"
                    aria-selected={dipilih}
                    data-aktif={i === aktif || undefined}
                    onPointerMove={() => {
                      papan.current = false;
                      if (i !== aktif) setAktif(i);
                    }}
                    onClick={() => pilih(i)}
                    className={cx("flex min-h-11 cursor-pointer select-none items-center gap-3 rounded-xl px-3 py-2 text-[15px] leading-5 sm:min-h-10", i === aktif && n.aktif, dipilih && n.terpilih)}
                  >
                    <span className="min-w-0 flex-1">{o.label}</span>
                    {o.ket && <span className="angka shrink-0 text-[13px] font-medium text-redup">{o.ket}</span>}
                    <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cx("shrink-0", n.centang, !dipilih && "invisible")}>
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </div>
                  {o.garis && i < pilihan.length - 1 && <div role="presentation" className={cx("mx-2.5 my-1 h-px", n.garis)} />}
                </Fragment>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}
