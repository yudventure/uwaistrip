import Link from "next/link";

import type { Situs } from "@/lib/tipe";
import { cx, wadah } from "./gaya";
import { Ikon, IkonWa } from "./ikon";
import { LogoLengkap } from "./logo";
import { NAV } from "./nav";
import { akunSosial } from "./sosial";
import { atributLuar, tautanWa } from "./wa";

export function Footer({ s, demo }: { s: Situs; demo: boolean }) {
  const wa = tautanWa(s, "Halo Uwais, saya mau tanya soal trip Raja Ampat.");
  const tahun = new Date().getFullYear();
  // Selama pratinjau, akun yang belum diisi tetap tampil dan mengarah ke blok kontak.
  const sosial = akunSosial(s).filter((a) => a.href || demo);
  const info: { ikon: React.ReactNode; isi: React.ReactNode }[] = [];
  if (s.alamat || s.area) info.push({ ikon: <Ikon nama="pin" ukuran={18} />, isi: <span>{s.alamat || s.area}</span> });
  if (s.jam) info.push({ ikon: <Ikon nama="clock" ukuran={18} />, isi: <span>{s.jam}</span> });
  const pil = "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-5 text-[15px] font-bold transition-colors";

  return (
    <footer className="di-navy bg-navy-900 text-di-navy">
      <div className={cx(wadah, "grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_.8fr_1.3fr]")}>
        <div>
          <LogoLengkap varian="gelap" className="h-32 w-auto" />
          <p className="judul-display mt-5 text-lg text-emas-300">{s.tagline}</p>
          <p className="mt-2 max-w-sm text-[15px] leading-6">{s.pendukung}</p>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-[.14em] text-white">Jelajahi</p>
          <ul className="mt-4 grid gap-2.5 text-[15px]">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-white hover:underline">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2 lg:col-span-1">
          <p className="text-sm font-bold uppercase tracking-[.14em] text-white">Hubungi kami</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row lg:max-w-xs lg:flex-col">
            <a href={wa.href} {...atributLuar(wa.luar)} aria-label={s.waNomor ? `Chat WhatsApp ${s.waTampil}` : undefined} className={cx(pil, "bg-wa text-white hover:bg-white hover:text-navy-900")}>
              <IkonWa ukuran={20} />
              {/* Nomor tampil di tombol dan langsung membuka WhatsApp; sebelum diisi, tombol menuju blok kontak. */}
              {s.waNomor ? <span className="angka">{s.waTampil}</span> : "Chat WhatsApp"}
            </a>
            {s.email && (
              <a href={`mailto:${s.email}`} className={cx(pil, "bg-white/10 text-white ring-1 ring-inset ring-white/20 hover:bg-white hover:text-navy-900")}>
                <Ikon nama="mail" ukuran={20} />
                {s.email}
              </a>
            )}
          </div>
          {sosial.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-3" aria-label="Media sosial">
              {sosial.map((a) => (
                <li key={a.kunci}>
                  <a
                    href={a.href || "/cara-pesan#kontak"}
                    {...atributLuar(!!a.href)}
                    aria-label={a.label}
                    title={a.href ? `${a.label} ${a.tampil === a.label ? "" : a.tampil}`.trim() : a.label}
                    className="grid size-12 place-items-center rounded-full bg-white/10 text-white ring-1 ring-inset ring-white/20 transition-colors hover:bg-emas-300 hover:text-navy-900"
                  >
                    <Ikon nama={a.ikon} ukuran={22} />
                  </a>
                </li>
              ))}
            </ul>
          )}
          {info.length > 0 && (
            <ul className="mt-5 grid gap-2.5 text-[15px]">
              {info.map((k, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-0.5 text-emas-300">{k.ikon}</span>
                  {k.isi}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-white/10 text-[13px]">
        <div className={cx(wadah, "flex flex-col gap-3 pt-6 md:flex-row md:items-center md:justify-between")}>
          <p>
            © {tahun} {s.nama}. Raja Ampat, bersama Uwais.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link href="/kebijakan-privasi" className="hover:text-white hover:underline">
                Kebijakan Privasi
              </Link>
            </li>
            <li>
              <Link href="/kebijakan-refund-reschedule" className="hover:text-white hover:underline">
                Kebijakan Refund & Reschedule
              </Link>
            </li>
          </ul>
        </div>
        <div className={cx(wadah, "pb-6 pt-4")}>
          <Link href="/kelola" rel="nofollow" className="inline-flex min-h-8 items-center gap-1.5 font-semibold hover:text-white hover:underline">
            <Ikon nama="lock" ukuran={14} />
            Operator Sign In
          </Link>
        </div>
      </div>
    </footer>
  );
}
