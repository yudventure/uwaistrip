import Link from "next/link";
import type { CSSProperties } from "react";

import { cx, wadah } from "./gaya";

export type Jejak = { href?: string; label: string };

/** Foto banner bawaan per halaman. `posisi` = titik yang dijaga tetap terlihat, `zoom` = perbesaran potongan. */
export const FOTO_SPANDUK = {
  openTrip: { foto: "/foto/piaynemo-panorama.jpg", posisi: "46% 58%", zoom: 1 },
  privateTrip: { foto: "/foto/piaynemo-karst.jpg", posisi: "70% 62%", zoom: 1 },
  panduan: { foto: "/foto/piaynemo-laguna.jpg", posisi: "60% 15%", zoom: 1 },
  caraPesan: { foto: "/foto/piaynemo-panorama.jpg", posisi: "86% 66%", zoom: 1.7 },
  tentang: { foto: "/foto/piaynemo-panorama.jpg", posisi: "20% 46%", zoom: 1.6 },
  faq: { foto: "/foto/piaynemo-karst.jpg", posisi: "82% 58%", zoom: 1.5 },
  favorit: { foto: "/foto/piaynemo-karst.jpg", posisi: "24% 80%", zoom: 1.45 },
  kebijakan: { foto: "/foto/piaynemo-panorama.jpg", posisi: "56% 34%", zoom: 1.35 },
} as const;

/**
 * Banner di bagian atas halaman (semua halaman selain beranda, yang punya hero sendiri):
 * foto Raja Ampat di balik lapisan navy, jejak halaman, judul, dan tepi ombak di dasarnya.
 *
 * Ponsel dan tablet: foto memenuhi banner di balik lapisan navy. Desktop: teks di kiri di
 * atas navy pekat, foto terlihat jelas di sisi kanan. Dengan `tumpuk` (halaman trip), di
 * ponsel dan tablet fotonya tampil utuh di atas teks, bukan di baliknya.
 */
export function Spanduk({
  jejak,
  eyebrow,
  atas,
  judul,
  lead,
  foto = "",
  posisi = "center",
  zoom = 1,
  alt = "",
  tumpuk = false,
  demo = false,
  tepi = "putih",
  children,
}: {
  /** Jejak halaman setelah "Beranda". Butir terakhir adalah halaman ini. */
  jejak: Jejak[];
  eyebrow?: string;
  /** Pengganti eyebrow, mis. lencana jenis trip. */
  atas?: React.ReactNode;
  judul: string;
  lead?: React.ReactNode;
  foto?: string;
  posisi?: string;
  zoom?: number;
  alt?: string;
  tumpuk?: boolean;
  /** Menandai banner yang masih memakai ilustrasi pengganti. */
  demo?: boolean;
  /** Warna bagian tepat di bawah banner, supaya ombaknya menyambung. */
  tepi?: "putih" | "kabut";
  children?: React.ReactNode;
}) {
  return (
    <section className={cx("spanduk di-navy", tumpuk && "spanduk--tumpuk")}>
      <div className="spanduk__foto" style={{ "--zoom": zoom, "--titik": posisi } as CSSProperties}>
        {foto ? <img src={foto} alt={alt} fetchPriority="high" decoding="async" /> : null}
        {demo && !foto ? <span className="spanduk__catatan">Ganti dengan foto asli</span> : null}
      </div>
      <div className="spanduk__tirai" aria-hidden="true" />
      <div className={cx(wadah, "spanduk__isi")}>
        <nav aria-label="Lokasi halaman" className="text-sm leading-5 text-white/80">
          <Link href="/" className="hover:text-white hover:underline">
            Beranda
          </Link>
          {jejak.map((j, i) => (
            <span key={`${j.label}${i}`}>
              {" / "}
              {j.href ? (
                <Link href={j.href} className="hover:text-white hover:underline">
                  {j.label}
                </Link>
              ) : (
                <span className="font-semibold text-white" aria-current="page">
                  {j.label}
                </span>
              )}
            </span>
          ))}
        </nav>
        <div className="spanduk__teks">
          {atas ? <div className="mt-5 flex flex-wrap gap-1.5">{atas}</div> : eyebrow ? <p className="eyebrow mt-4">{eyebrow}</p> : null}
          <h1 className={cx("judul-display text-[32px] leading-[38px] text-white sm:text-[44px] sm:leading-[50px]", atas ? "mt-3.5" : "mt-1.5")}>{judul}</h1>
          {lead && <p className="mt-3.5 text-[16px] leading-7 text-white/85 sm:text-[17px]">{lead}</p>}
          {children}
        </div>
      </div>
      <svg className={cx("spanduk__ombak", tepi === "kabut" ? "text-kabut" : "text-white")} viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 34 C 200 10, 420 8, 660 28 C 860 44, 1040 50, 1210 36 C 1310 28, 1390 26, 1440 28 L1440 60 L0 60 Z" fill="currentColor" opacity="0.32" />
        <path d="M0 46 C 240 22, 480 24, 720 42 C 900 55, 1080 58, 1250 48 C 1340 43, 1400 41, 1440 41 L1440 60 L0 60 Z" fill="currentColor" />
      </svg>
    </section>
  );
}
