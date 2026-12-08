import Link from "next/link";

import type { Situs } from "@/lib/tipe";
import { cx, wadah } from "./gaya";
import { Ikon, IkonWa } from "./ikon";
import { LogoUtama } from "./logo";
import { NAV } from "./nav";
import { atributLuar, tautanWa } from "./wa";

export function Footer({ s, demo }: { s: Situs; demo: boolean }) {
  const wa = tautanWa(s);
  const tahun = new Date().getFullYear();
  const kontak: { ikon: React.ReactNode; isi: React.ReactNode }[] = [];
  if (s.waNomor)
    kontak.push({ ikon: <IkonWa ukuran={18} />, isi: <a href={wa.href} {...atributLuar(wa.luar)} className="hover:text-white hover:underline">{s.waTampil}</a> });
  if (s.email) kontak.push({ ikon: <Ikon nama="mail" ukuran={18} />, isi: <a href={`mailto:${s.email}`} className="hover:text-white hover:underline">{s.email}</a> });
  if (s.instagram)
    kontak.push({
      ikon: <Ikon nama="instagram" ukuran={18} />,
      isi: <a href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noopener" className="hover:text-white hover:underline">@{s.instagram}</a>,
    });
  if (s.tiktok)
    kontak.push({ ikon: <Ikon nama="camera" ukuran={18} />, isi: <a href={`https://www.tiktok.com/@${s.tiktok}`} target="_blank" rel="noopener" className="hover:text-white hover:underline">TikTok @{s.tiktok}</a> });
  if (s.alamat || s.area) kontak.push({ ikon: <Ikon nama="pin" ukuran={18} />, isi: <span>{s.alamat || s.area}</span> });
  if (s.jam) kontak.push({ ikon: <Ikon nama="clock" ukuran={18} />, isi: <span>{s.jam}</span> });

  return (
    <footer className="di-navy bg-navy-900 text-di-navy">
      <div className={cx(wadah, "grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1.2fr]")}>
        <div>
          <span className="inline-block rounded-3xl bg-white p-3 shadow-kartu">
            <LogoUtama className="h-28 w-auto" />
          </span>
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
        <div>
          <p className="text-sm font-bold uppercase tracking-[.14em] text-white">Hubungi kami</p>
          {kontak.length ? (
            <ul className="mt-4 grid gap-3 text-[15px]">
              {kontak.map((k, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-0.5 text-emas-300">{k.ikon}</span>
                  {k.isi}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-[15px]">Kontak resmi segera diumumkan.</p>
          )}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className={cx(wadah, "flex flex-col gap-2 py-6 text-[13px] sm:flex-row sm:items-center sm:justify-between")}>
          <p>
            © {tahun} {s.nama}. Raja Ampat, bersama Uwais.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {demo && <p>Versi pratinjau — harga, jadwal, dan kontak masih contoh.</p>}
            <p>Foto Piaynemo: peter harris (CC0, Wikimedia Commons)</p>
            <Link href="/kelola" className="hover:text-white hover:underline" rel="nofollow">
              Masuk tim
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
