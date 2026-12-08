import { cx } from "./gaya";

export function KepalaBagian({
  eyebrow,
  judul,
  lead,
  tengah = false,
  ornamen = false,
  tingkat = "h2",
  id,
  gelap = false,
  children,
}: {
  eyebrow?: string;
  judul: string;
  lead?: React.ReactNode;
  tengah?: boolean;
  ornamen?: boolean;
  tingkat?: "h1" | "h2";
  id?: string;
  gelap?: boolean;
  children?: React.ReactNode;
}) {
  const H = tingkat;
  return (
    <header className={cx("max-w-2xl", tengah && "mx-auto text-center")}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <H
        id={id}
        className={cx(
          "judul-display mt-2",
          tingkat === "h1" ? "text-[34px] leading-[40px] sm:text-[44px] sm:leading-[50px]" : "text-[28px] leading-[34px] sm:text-[36px] sm:leading-[42px]",
          gelap ? "text-white" : "text-navy-700",
        )}
      >
        {judul}
      </H>
      {ornamen && <img src="/brand/ornament-divider.svg" alt="" width={220} height={16} className={cx("mt-4 h-4 w-[220px]", tengah && "mx-auto")} />}
      {lead && <p className={cx("mt-4 text-[17px] leading-7", gelap ? "text-di-navy" : "text-redup")}>{lead}</p>}
      {children}
    </header>
  );
}
