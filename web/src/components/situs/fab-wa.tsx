import { IkonWa } from "./ikon";

export function FabWa({ href, luar }: { href: string; luar: boolean }) {
  return (
    <a
      href={href}
      {...(luar ? { target: "_blank", rel: "noopener" } : {})}
      aria-label="Chat WhatsApp dengan Uwais"
      className="fab-wa fixed bottom-5 right-5 z-30 hidden lg:inline-flex min-h-14 items-center gap-2 rounded-full bg-wa pl-4 pr-5 text-[15px] font-bold text-white shadow-besar transition-colors hover:bg-navy-900 tanpa-cetak"
    >
      <IkonWa ukuran={24} />
      <span>Chat</span>
    </a>
  );
}
