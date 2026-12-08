import type { Metadata } from "next";
import Link from "next/link";

import { cx, tombol, wadah } from "@/components/situs/gaya";
import { Ikon, IkonWa } from "@/components/situs/ikon";
import { KepalaBagian } from "@/components/situs/kepala-bagian";
import { muatSitus } from "@/components/situs/muat";
import { atributLuar, tautanWa } from "@/components/situs/wa";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pertanyaan yang Sering Diajukan",
  description: "Jawaban seputar open trip dan private trip Raja Ampat: perbedaan keduanya, uang muka dan pelunasan, pembatalan, cuaca, dan persiapan.",
};

const GRUP = ["Umum", "Pemesanan", "Selama trip"] as const;

export default async function HalamanFaq() {
  const s = await muatSitus();
  const wa = tautanWa(s, "Halo Uwais, saya punya pertanyaan soal trip.");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: s.faq.map((f) => ({ "@type": "Question", name: f.t, acceptedAnswer: { "@type": "Answer", text: f.j } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="border-b border-garis bg-gading">
        <div className={cx(wadah, "py-12 sm:py-14")}>
          <nav aria-label="Lokasi halaman" className="mb-5 text-sm text-redup">
            <Link href="/" className="hover:text-navy-700 hover:underline">
              Beranda
            </Link>{" "}
            / <span className="text-tinta">FAQ</span>
          </nav>
          <KepalaBagian tingkat="h1" eyebrow="FAQ" judul="Pertanyaan yang sering diajukan" lead="Tidak menemukan jawabannya? Tanyakan langsung — admin kami membalas setiap hari." />
        </div>
      </section>
      <section className="bg-white py-14">
        <div className={cx(wadah, "grid max-w-[880px] gap-12")}>
          {GRUP.map((g) => {
            const isi = s.faq.filter((f) => f.grup === g);
            if (!isi.length) return null;
            return (
              <section key={g} aria-labelledby={`faq-${g}`}>
                <h2 id={`faq-${g}`} className="judul-display text-2xl text-navy-700">
                  {g}
                </h2>
                <div className="mt-5 grid gap-3">
                  {isi.map((f) => (
                    <details key={f.t} className="rounded-2xl border border-garis bg-white open:bg-gading/50">
                      <summary className="flex min-h-14 items-center justify-between gap-4 px-5 py-4 text-left text-[16px] font-semibold text-navy-700">
                        {f.t}
                        <Ikon nama="chevron" ukuran={20} className="putar text-emas-500 transition-transform" />
                      </summary>
                      <p className="px-5 pb-5 text-[15px] leading-7 text-tinta">{f.j}</p>
                    </details>
                  ))}
                </div>
              </section>
            );
          })}
          <div className="flex flex-col items-start gap-4 rounded-2xl bg-laguna-100 p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[17px] font-semibold text-navy-700">Masih ada pertanyaan?</p>
            <a href={wa.href} {...atributLuar(wa.luar)} className={tombol.wa}>
              <IkonWa ukuran={20} />
              Tanya lewat WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
