/** Kelas Tailwind bersama situs publik (tombol, lencana, wadah), setara komponen brand/components. */
export const cx = (...k: (string | false | null | undefined)[]) => k.filter(Boolean).join(" ");

const dasar =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border-[1.5px] font-semibold leading-tight no-underline transition-colors active:translate-y-px";
const WARNA = {
  utama: "border-transparent bg-toska-600 text-white hover:bg-toska-700",
  garis: "border-toska-600 text-toska-700 hover:bg-toska-100",
  wa: "border-transparent bg-wa text-white hover:bg-navy-900",
  emas: "border-transparent bg-emas-300 text-navy-900 hover:bg-emas-500",
  hantu: "border-di-navy text-white hover:bg-navy-900",
};
type Varian = keyof typeof WARNA;
const buat = (ukuran: string) => Object.fromEntries(Object.entries(WARNA).map(([k, v]) => [k, `${dasar} ${ukuran} ${v}`])) as Record<Varian, string>;
/** Tombol ukuran biasa (tinggi 48px). */
export const tombol = buat("min-h-12 px-5 text-base");
/** Tombol kecil (tinggi 44px, tetap memenuhi target sentuh). */
export const tombolKecil = buat("min-h-11 px-4 text-sm");
export const penuh = "w-full";

export type NadaLencana = "open" | "private" | "ada" | "sedikit" | "penuh" | "emas" | "gelap" | "netral";
const NADA: Record<NadaLencana, string> = {
  open: "bg-laguna-100 text-navy-700",
  private: "bg-emas-100 text-emas-700",
  ada: "bg-sukses-lembut text-sukses",
  sedikit: "bg-waspada-lembut text-waspada",
  penuh: "bg-bahaya-lembut text-bahaya",
  emas: "bg-emas-300 text-navy-900",
  gelap: "bg-navy-900 text-white",
  netral: "bg-gading text-redup",
};
export const lencana = (nada: NadaLencana) =>
  `inline-flex w-fit min-h-6 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-xs font-semibold tracking-[.02em] ${NADA[nada]}`;

export const wadah = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";
export const masukan =
  "w-full min-h-12 rounded-[10px] border border-garis-kuat/60 bg-white px-3.5 text-base text-tinta placeholder:text-redup/70 focus:border-laguna-600 focus:outline-none focus:ring-2 focus:ring-laguna-600/25";
export const label = "mb-1.5 block text-sm font-semibold text-tinta";
