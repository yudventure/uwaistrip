import { cx } from "./gaya";

/**
 * Logo utama Uwais (berkas asli dari klien, hanya ruang putih di sekelilingnya
 * yang dipangkas). Dipakai di header, footer, dan dashboard.
 */
export function LogoUtama({ className, besar = false, prioritas = false }: { className?: string; besar?: boolean; prioritas?: boolean }) {
  return (
    <img
      src={besar ? "/brand/uwais-logo-utama.webp" : "/brand/uwais-logo-utama-240.webp"}
      alt="Uwais Raja Ampat Trip"
      width={besar ? 480 : 240}
      height={besar ? 449 : 225}
      fetchPriority={prioritas ? "high" : undefined}
      className={cx("block", className ?? "h-auto w-full")}
    />
  );
}
