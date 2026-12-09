import Link from "next/link";

import type { Situs } from "@/lib/tipe";
import { cx, wadah } from "./gaya";
import { Ikon, IkonWa } from "./ikon";
import { KepalaBagian } from "./kepala-bagian";
import { atributLuar, tautanWa } from "./wa";

/** Kerangka halaman kebijakan: kepala, isi berupa beberapa `BagianKebijakan`, lalu kontak. */
export function HalamanKebijakan({ s, judul, lead, pesanWa, children }: { s: Situs; judul: string; lead: string; pesanWa: string; children: React.ReactNode }) {
  const wa = tautanWa(s, pesanWa);
  return (
    <>
      <section className="border-b border-garis bg-kabut">
        <div className={cx(wadah, "py-12 sm:py-14")}>
          <nav aria-label="Lokasi halaman" className="mb-5 text-sm text-redup">
            <Link href="/" className="hover:text-navy-700 hover:underline">
              Beranda
            </Link>{" "}
            / <span className="text-tinta">{judul}</span>
          </nav>
          <KepalaBagian tingkat="h1" eyebrow="Kebijakan" judul={judul} lead={lead} />
        </div>
      </section>
      <section className="bg-white py-12 sm:py-14">
        <div className={wadah}>
          <div className="grid max-w-[760px] gap-10">{children}</div>
          <div className="mt-12 max-w-[760px] rounded-2xl bg-kabut p-6 sm:p-8">
            <h2 className="text-lg font-bold text-navy-700">Ada pertanyaan soal halaman ini?</h2>
            <p className="mt-2 text-[15px] leading-6 text-redup">Hubungi admin {s.nama}. Sebutkan kode pesanan bila sudah punya.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a href={wa.href} {...atributLuar(wa.luar)} className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-wa px-5 text-[15px] font-bold text-white transition-colors hover:bg-navy-900">
                <IkonWa ukuran={20} />
                {s.waNomor ? <span className="angka">{s.waTampil}</span> : "Chat WhatsApp"}
              </a>
              {s.email && (
                <a href={`mailto:${s.email}`} className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-white px-5 text-[15px] font-bold text-navy-700 ring-1 ring-inset ring-garis transition-colors hover:bg-navy-900 hover:text-white">
                  <Ikon nama="mail" ukuran={20} />
                  {s.email}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function BagianKebijakan({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-[20px] font-extrabold leading-7 text-navy-900">{judul}</h2>
      <div className="mt-3 grid gap-3 text-[16px] leading-7 text-tinta [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-1.5 [&_ul]:pl-5">{children}</div>
    </section>
  );
}

/** Teks dari dashboard: baris kosong memisahkan paragraf. */
export function Paragraf({ teks }: { teks: string }) {
  return (
    <>
      {teks
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i}>{p}</p>
        ))}
    </>
  );
}
