import Link from "next/link";

import type { Situs } from "@/lib/tipe";
import { cx, wadah } from "./gaya";
import { Ikon, IkonWa } from "./ikon";
import { LogoLengkap } from "./logo";
import { NAV } from "./nav";
import { akunSosial } from "./sosial";
import { atributLuar, tautanWa } from "./wa";

/**
 * Footer, disusun seperti footer Bakoeria: logo dengan paragraf tentang dan
 * tagline, menu "Jelajahi", kolom "Kontak" (WhatsApp, email, lokasi, jam) dengan
 * "Ikuti kami" di bawahnya, lalu baris hak cipta, tautan kebijakan, dan pintu
 * masuk operator.
 */
const Judul = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <p className={cx("text-[12px] font-bold uppercase tracking-[.22em] text-emas-300", className)}>{children}</p>
);
const baris = "inline-flex max-w-full items-center gap-2.5 font-bold text-white/85 transition-colors hover:text-white";

export function Footer({ s, demo }: { s: Situs; demo: boolean }) {
  const wa = tautanWa(s, "Halo Uwais, saya mau tanya soal trip Raja Ampat.");
  const tahun = new Date().getFullYear();
  // Selama pratinjau, akun yang belum diisi tetap tampil dan mengarah ke blok kontak.
  const sosial = akunSosial(s).filter((a) => a.href || demo);
  /* Kalimat pertama teks "Tentang" (dashboard → Website) menjadi paragraf pengantar. */
  const tentang = (s.tentang.split(/(?<=[.!?])\s+/)[0] ?? "").trim().slice(0, 220) || s.pendukung;

  return (
    <footer className="di-navy relative overflow-hidden bg-navy-900 text-white/70">
      <svg aria-hidden="true" viewBox="0 0 860 420" className="pointer-events-none absolute -bottom-10 -right-40 w-[860px] max-w-none text-white opacity-[0.05]" fill="currentColor">
        <path d="M0 420C130 262 300 184 440 250c70 40 120 52 176 22 62-33 70-104 18-132-44-24-92 4-84 46 5 26 34 36 52 20-8 34-62 38-86-2-34-56 14-128 96-124 96 5 150 104 96 192-46 76-150 98-268 60C310 296 160 330 0 420Z" />
        <path d="M200 420c110-74 250-86 380-40 96 34 190 22 280-50v90Z" />
      </svg>
      <div className={cx(wadah, "relative grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_repeat(2,minmax(0,1fr))] lg:py-16")}>
        <div>
          <LogoLengkap varian="gelap" className="h-[136px] w-auto" />
          <p className="mt-5 max-w-[38ch] text-[15px] leading-relaxed">{tentang}</p>
          <p className="mt-4 font-[family-name:var(--font-skrip)] text-[22px] leading-7 text-emas-300">{s.tagline}</p>
        </div>

        <div>
          <Judul>Jelajahi</Judul>
          <ul className="mt-4 grid gap-2.5">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-[15px] font-bold text-white/85 transition-colors hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 md:col-span-2 lg:col-span-1">
          <Judul>Kontak</Judul>
          <ul className="mt-4 grid gap-3 text-[15px]">
            <li>
              {/* Nomor tampil dan langsung membuka WhatsApp; sebelum nomor ada, menuju blok kontak. */}
              <a href={wa.href} {...atributLuar(wa.luar)} aria-label={s.waNomor ? `Chat WhatsApp ${s.waTampil}` : undefined} className={baris}>
                <IkonWa ukuran={20} className="text-emas-300" />
                {s.waNomor ? <span className="angka">{s.waTampil}</span> : "Chat WhatsApp"}
              </a>
            </li>
            {s.email && (
              <li>
                <a href={`mailto:${s.email}`} className={baris}>
                  <Ikon nama="mail" ukuran={20} className="text-emas-300" />
                  <span className="min-w-0 [overflow-wrap:anywhere]">{s.email}</span>
                </a>
              </li>
            )}
            {(s.alamat || s.area) && (
              <li className="flex items-start gap-2.5 font-bold text-white/85">
                <Ikon nama="pin" ukuran={20} className="mt-0.5 text-emas-300" />
                <span>{s.alamat || s.area}</span>
              </li>
            )}
            {s.jam && (
              <li className="flex items-start gap-2.5 font-bold text-white/85">
                <Ikon nama="clock" ukuran={20} className="mt-0.5 text-emas-300" />
                <span>{s.jam}</span>
              </li>
            )}
          </ul>
          {sosial.length > 0 && (
            <>
              <Judul className="mt-7">Ikuti kami</Judul>
              <ul className="mt-3 flex gap-2" aria-label="Media sosial">
                {sosial.map((a) => (
                  <li key={a.kunci}>
                    <a
                      href={a.href || "/cara-pesan#kontak"}
                      {...atributLuar(!!a.href)}
                      aria-label={a.label}
                      title={a.href ? `${a.label} ${a.tampil === a.label ? "" : a.tampil}`.trim() : a.label}
                      className="grid size-10 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                    >
                      <Ikon nama={a.ikon} ukuran={20} />
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className={cx(wadah, "flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6 text-[13.5px] text-white/55")}>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>
              © {tahun} {s.nama}. Hak cipta dilindungi.
            </p>
            <Link href="/kebijakan-privasi" className="hover:text-white hover:underline">
              Kebijakan Privasi
            </Link>
            <Link href="/kebijakan-refund-reschedule" className="hover:text-white hover:underline">
              Kebijakan Refund & Reschedule
            </Link>
          </div>
          <Link href="/kelola" rel="nofollow" className="inline-flex items-center gap-1.5 font-bold hover:text-white">
            <Ikon nama="lock" ukuran={16} />
            Operator Sign In
          </Link>
        </div>
      </div>
    </footer>
  );
}
