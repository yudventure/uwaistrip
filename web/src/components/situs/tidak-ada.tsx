import Link from "next/link";

import { cx, tombol, wadah } from "./gaya";

export function TidakAda() {
  return (
    <section className="bg-white py-16 sm:py-24">
      <div className={cx(wadah, "flex max-w-xl flex-col items-center text-center")}>
        <img src="/brand/uwais-logo-utama-240.webp" alt="" width={240} height={225} className="h-28 w-auto" />
        <p className="eyebrow mt-6">404</p>
        <h1 className="judul-display mt-2 text-[32px] leading-[40px] text-navy-700">Halaman ini tidak ditemukan</h1>
        <p className="mt-3 text-[17px] leading-7 text-redup">Mungkin tautannya sudah berubah, atau trip itu tidak lagi ditawarkan. Coba mulai dari jadwal open trip.</p>
        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link href="/open-trip" className={tombol.utama}>
            Lihat jadwal open trip
          </Link>
          <Link href="/" className={tombol.garis}>
            Ke beranda
          </Link>
        </div>
      </div>
    </section>
  );
}
