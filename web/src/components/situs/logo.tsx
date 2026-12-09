import { cx } from "./gaya";

/**
 * Logo Uwais, dipecah dari berkas logo asli klien (gambarnya tidak digambar ulang):
 * latar putih dibuat transparan, tersedia versi terang (untuk latar terang) dan
 * versi gelap (warna navy diubah terang, untuk latar gelap). Jadi logo tidak perlu
 * kartu atau kotak putih di belakangnya.
 */
type Varian = "terang" | "gelap";

/** Emblem "U" saja, tanpa tulisan UWAIS dan RAJA AMPAT TRIP. */
export function LogoEmblem({ varian = "terang", className, prioritas = false, alt = "Uwais Raja Ampat Trip" }: { varian?: Varian; className?: string; prioritas?: boolean; alt?: string }) {
  return (
    <img
      src={`/brand/uwais-emblem-${varian}.webp`}
      alt={alt}
      width={248}
      height={200}
      fetchPriority={prioritas ? "high" : undefined}
      className={cx("block", className ?? "h-auto w-full")}
    />
  );
}

/** Logo lengkap: emblem U, tulisan UWAIS, dan RAJA AMPAT TRIP. */
export function LogoLengkap({ varian = "terang", className, alt = "Uwais Raja Ampat Trip" }: { varian?: Varian; className?: string; alt?: string }) {
  return <img src={`/brand/uwais-logo-${varian}.webp`} alt={alt} width={480} height={492} className={cx("block", className ?? "h-auto w-full")} />;
}
