import { cx } from "./gaya";

/**
 * Foto trip, atau ilustrasi brand sebagai pengganti sampai foto asli tersedia.
 * `posisi` menggeser ilustrasi/foto (CSS background-position / object-position).
 */
export function Foto({
  src = "",
  posisi = "center",
  alt = "",
  bingkai = "bulat",
  rasio = "16 / 10",
  demo = false,
  className,
  children,
}: {
  src?: string;
  posisi?: string;
  alt?: string;
  bingkai?: "u" | "bulat" | "tanpa";
  rasio?: string;
  demo?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cx("foto", bingkai === "u" && "bingkai-u", bingkai === "bulat" && "rounded-2xl", className)}
      style={{ aspectRatio: rasio, backgroundPosition: posisi }}
      role={!src && alt ? "img" : undefined}
      aria-label={!src && alt ? alt : undefined}
    >
      {src ? <img src={src} alt={alt} loading="lazy" style={{ objectPosition: posisi }} /> : null}
      {demo && !src ? (
        <span className={cx("absolute rounded-md bg-navy-900/90 px-2 py-0.5 text-[11px] font-semibold leading-4 text-white", bingkai === "u" ? "right-3 top-3" : "bottom-2 right-2")}>Ganti dengan foto asli</span>
      ) : null}
      {children}
    </div>
  );
}
