"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cx } from "./gaya";
import { Ikon, IkonWa, type NamaIkon } from "./ikon";

/** Bilah tab bawah ala aplikasi, hanya di ponsel dan tablet. */
export function TabBawah({ waHref, waLuar }: { waHref: string; waLuar: boolean }) {
  const path = usePathname();
  const item: { href: string; label: string; ikon: NamaIkon | "wa"; luar?: boolean }[] = [
    { href: "/", label: "Beranda", ikon: "home" },
    { href: "/open-trip", label: "Jadwal", ikon: "calendar" },
    { href: "/favorit", label: "Favorit", ikon: "heart" },
    { href: "/private-trip", label: "Private", ikon: "ship" },
    { href: waHref, label: "Chat", ikon: "wa", luar: waLuar },
  ];
  const aktif = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
  return (
    <nav aria-label="Navigasi bawah" className="tab-bawah tanpa-cetak fixed inset-x-0 bottom-0 z-40 lg:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-5 rounded-t-[26px] bg-gradient-to-r from-navy-900 via-toska-800 to-navy-900 px-2 pb-[calc(env(safe-area-inset-bottom)+6px)] pt-2 shadow-[0_-10px_30px_-12px_rgba(6,31,61,.45)]">
        {item.map((x) => {
          const kini = !x.luar && aktif(x.href);
          return (
            <li key={x.label}>
              <Link
                href={x.href}
                {...(x.luar ? { target: "_blank", rel: "noopener" } : {})}
                aria-current={kini ? "page" : undefined}
                className={cx("flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[11.5px] font-semibold leading-none transition-colors", kini ? "text-toska-300" : "text-white/75 hover:text-white")}
              >
                {x.ikon === "wa" ? <IkonWa ukuran={22} /> : <Ikon nama={x.ikon} ukuran={22} />}
                {x.label}
                <span className={cx("h-1 w-5 rounded-full", kini ? "bg-toska-300" : "bg-transparent")} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
