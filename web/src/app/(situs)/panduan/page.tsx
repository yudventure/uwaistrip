import type { Metadata } from "next";
import Link from "next/link";

import { cx, tombol, wadah } from "@/components/situs/gaya";
import { Ikon, type NamaIkon } from "@/components/situs/ikon";
import { KepalaBagian } from "@/components/situs/kepala-bagian";
import { FOTO_SPANDUK, Spanduk } from "@/components/situs/spanduk";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panduan ke Raja Ampat",
  description: "Kapan waktu terbaik ke Raja Ampat, cara ke sana dari Sorong, kartu jasa lingkungan (PIN), barang bawaan, serta etika menjaga terumbu.",
};

type Musim = "tenang" | "peralihan" | "angin";
const MUSIM: { b: string; m: Musim; manta?: boolean }[] = [
  { b: "Jan", m: "tenang", manta: true },
  { b: "Feb", m: "tenang", manta: true },
  { b: "Mar", m: "tenang", manta: true },
  { b: "Apr", m: "tenang", manta: true },
  { b: "Mei", m: "peralihan" },
  { b: "Jun", m: "angin" },
  { b: "Jul", m: "angin" },
  { b: "Agu", m: "angin" },
  { b: "Sep", m: "peralihan" },
  { b: "Okt", m: "tenang" },
  { b: "Nov", m: "tenang" },
  { b: "Des", m: "tenang", manta: true },
];
const WARNA: Record<Musim, string> = { tenang: "bg-laguna-600 text-white", peralihan: "bg-toska-100 text-navy-700", angin: "bg-pasir text-emas-700" };
const LABEL: Record<Musim, string> = { tenang: "Laut umumnya tenang", peralihan: "Peralihan", angin: "Angin lebih kencang di beberapa rute" };

const BAWAAN: { ikon: NamaIkon; isi: string }[] = [
  { ikon: "sun", isi: "Topi, kacamata hitam, dan sunscreen ramah terumbu (tanpa oxybenzone)" },
  { ikon: "shirt", isi: "Pakaian renang dan baju ganti yang cepat kering" },
  { ikon: "backpack", isi: "Kantong kedap air untuk ponsel dan dompet" },
  { ikon: "pill", isi: "Obat pribadi dan obat anti mabuk laut" },
  { ikon: "battery", isi: "Power bank — listrik di homestay biasanya menyala malam hari" },
  { ikon: "banknote", isi: "Uang tunai secukupnya; ATM umumnya hanya ada di Sorong dan Waisai" },
];

const ETIKA: { ikon: NamaIkon; isi: string }[] = [
  { ikon: "footprints", isi: "Jangan menginjak, menyentuh, atau berdiri di atas karang — patahan kecil butuh puluhan tahun untuk tumbuh lagi." },
  { ikon: "shell", isi: "Jangan mengambil apa pun dari laut atau pantai: kerang, karang, maupun pasir." },
  { ikon: "trash", isi: "Bawa kembali sampahmu, terutama plastik sekali pakai." },
  { ikon: "people", isi: "Berpakaian sopan saat singgah di kampung, dan minta izin sebelum memotret warga." },
  { ikon: "lifebuoy", isi: "Pakai pelampung saat snorkeling dan ikuti arahan pemandu tentang arus." },
];

export default function HalamanPanduan() {
  return (
    <>
      <Spanduk jejak={[{ label: "Panduan" }]} eyebrow="Panduan" judul="Sebelum berangkat ke Raja Ampat" lead="Musim terbaik, cara ke sana, apa yang perlu dibawa, dan cara menjaga laut tetap utuh untuk tamu berikutnya." {...FOTO_SPANDUK.panduan}>
        <nav aria-label="Isi panduan" className="mt-6 flex flex-wrap gap-2">
          {[
            ["#musim", "Musim"],
            ["#perjalanan", "Cara ke sana"],
            ["#pin", "Kartu PIN"],
            ["#bawaan", "Barang bawaan"],
            ["#etika", "Etika & keselamatan"],
          ].map(([h, l]) => (
            <a key={h} href={h} className="inline-flex min-h-11 items-center rounded-full bg-white/12 px-4 text-sm font-semibold text-white ring-1 ring-inset ring-white/30 backdrop-blur-sm transition-colors hover:bg-white hover:text-navy-900">
              {l}
            </a>
          ))}
        </nav>
      </Spanduk>

      <section id="musim" className="scroll-mt-24 bg-white py-14" aria-labelledby="judul-musim">
        <div className={wadah}>
          <KepalaBagian eyebrow="Musim" judul="Kapan waktu terbaik?" id="judul-musim" lead="Raja Ampat bisa dikunjungi sepanjang tahun. Oktober–April laut umumnya lebih tenang, dan peluang bertemu manta paling besar Desember–April." />
          <ul className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-12">
            {MUSIM.map((x) => (
              <li key={x.b} className={cx("rounded-xl px-2 py-3 text-center", WARNA[x.m])}>
                <span className="block text-[15px] font-bold">{x.b}</span>
                <span className="mt-1 block text-[11px] font-semibold leading-4">{x.manta ? "Manta" : " "}</span>
              </li>
            ))}
          </ul>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-redup">
            {(Object.keys(LABEL) as Musim[]).map((m) => (
              <li key={m} className="flex items-center gap-2">
                <span className={cx("size-3.5 rounded", WARNA[m])} aria-hidden="true" />
                {LABEL[m]}
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-3xl text-[15px] leading-6 text-redup">Saat angin kencang, kami memilih rute di sisi pulau yang lebih terlindung. Musim adalah pola umum, bukan jaminan — cuaca harian tetap menentukan.</p>
        </div>
      </section>

      <section id="perjalanan" className="scroll-mt-24 bg-kabut py-14" aria-labelledby="judul-perjalanan">
        <div className={wadah}>
          <KepalaBagian eyebrow="Perjalanan" judul="Cara ke Raja Ampat" id="judul-perjalanan" />
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              { ikon: "plane" as const, judul: "Terbang ke Sorong", teks: "Penerbangan ke Bandara Domine Eduard Osok (SOQ), Sorong, biasanya transit di Jakarta, Makassar, atau Manado. Usahakan tiba pagi atau siang." },
              { ikon: "ship" as const, judul: "Kapal cepat ke Waisai", teks: "Dari Pelabuhan Sorong, kapal cepat ke Waisai — ibu kota Raja Ampat — sekitar dua jam, tergantung kapal dan cuaca." },
              { ikon: "speedboat" as const, judul: "Speedboat ke pulau", teks: "Dari Waisai, speedboat Uwais membawa rombongan ke homestay dan titik-titik trip. Untuk peserta open trip, penjemputan diatur dari titik kumpul." },
            ].map((x, i) => (
              <li key={x.judul} className="rounded-2xl bg-white p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-navy-700 text-white">
                    <Ikon nama={x.ikon} ukuran={22} />
                  </span>
                  <span className="text-sm font-semibold text-redup">Langkah {i + 1}</span>
                </div>
                <h3 className="mt-4 text-[17px] font-bold text-navy-700">{x.judul}</h3>
                <p className="mt-2 text-[15px] leading-6 text-redup">{x.teks}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="pin" className="scroll-mt-24 bg-white py-14" aria-labelledby="judul-pin">
        <div className={cx(wadah, "grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center")}>
          <KepalaBagian
            eyebrow="Kartu PIN"
            judul="Kartu jasa lingkungan"
            id="judul-pin"
            lead="Setiap pengunjung Raja Ampat wajib memiliki kartu jasa lingkungan (PIN). Dananya dipakai untuk konservasi kawasan dan masyarakat setempat."
          />
          <div className="rounded-2xl bg-toska-100 p-6">
            <ul className="grid gap-3 text-[15px] leading-6 text-tinta">
              <li className="flex gap-2.5">
                <Ikon nama="banknote" ukuran={18} className="mt-1 text-navy-700" />
                Tarif terbaru dikonfirmasi admin saat pemesanan, karena bisa berubah sewaktu-waktu.
              </li>
              <li className="flex gap-2.5">
                <Ikon nama="ticketX" ukuran={18} className="mt-1 text-navy-700" />
                Pada open trip, kartu PIN belum termasuk harga — lihat daftar “Belum termasuk” di setiap trip.
              </li>
              <li className="flex gap-2.5">
                <Ikon nama="idCard" ukuran={18} className="mt-1 text-navy-700" />
                Simpan kartu selama di Raja Ampat; petugas bisa memeriksanya di titik wisata.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section id="bawaan" className="scroll-mt-24 bg-kabut py-14" aria-labelledby="judul-bawaan">
        <div className={wadah}>
          <KepalaBagian eyebrow="Barang bawaan" judul="Yang perlu dibawa" id="judul-bawaan" lead="Alat snorkeling dan pelampung sudah kami sediakan. Sisanya, siapkan ini:" />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BAWAAN.map((x) => (
              <li key={x.isi} className="flex gap-3 rounded-2xl bg-white p-5 text-[15px] leading-6">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-toska-100 text-navy-700">
                  <Ikon nama={x.ikon} ukuran={20} />
                </span>
                {x.isi}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="etika" className="scroll-mt-24 bg-white py-14" aria-labelledby="judul-etika">
        <div className={cx(wadah, "grid gap-8 lg:grid-cols-[1fr_1.3fr]")}>
          <KepalaBagian eyebrow="Etika & keselamatan" judul="Jaga Raja Ampat tetap utuh" id="judul-etika" lead="Terumbu di sini termasuk yang paling kaya di dunia. Beberapa kebiasaan kecil menjaganya untuk tamu berikutnya." />
          <ul className="grid gap-3">
            {ETIKA.map((x) => (
              <li key={x.isi} className="flex gap-3.5 rounded-2xl border border-garis p-4 text-[15px] leading-6">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sukses-lembut text-sukses">
                  <Ikon nama={x.ikon} ukuran={20} />
                </span>
                <span className="min-w-0 self-center">{x.isi}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="di-navy bg-navy-700 py-14">
        <div className={cx(wadah, "flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between")}>
          <div>
            <h2 className="judul-display text-[28px] leading-9 text-white">Sudah siap?</h2>
            <p className="mt-1 text-[17px] text-di-navy">Lihat jadwal terdekat atau rancang perjalananmu sendiri.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/open-trip" className={tombol.emas}>
              Jadwal open trip
            </Link>
            <Link href="/private-trip" className={tombol.hantu}>
              Private trip
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
