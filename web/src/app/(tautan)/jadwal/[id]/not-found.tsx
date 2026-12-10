import Link from "next/link";

/** Tautan satu tanggal yang sudah lewat atau dihapus (mis. dari story lama). */
export default function JadwalTidakAda() {
  return (
    <div className="mx-auto w-full max-w-[600px] px-5 py-16">
      <div className="rounded-3xl bg-white p-6 text-center shadow-kecil ring-1 ring-garis/70">
        <p className="text-[18px] font-bold text-navy-900">Jadwal ini sudah tidak tersedia</p>
        <p className="mt-1.5 text-[15px] leading-6 text-redup">Tanggalnya mungkin sudah lewat atau diganti. Pilih tanggal lain yang masih dibuka.</p>
        <Link href="/jadwal" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-toska-600 px-5 text-[15px] font-semibold text-white hover:bg-toska-700">
          Lihat semua jadwal
        </Link>
      </div>
    </div>
  );
}
