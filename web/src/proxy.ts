import { NextResponse, type NextRequest } from "next/server";

/**
 * Alamat skrip halaman memuat nama folder rute apa adanya, mis.
 * /_next/static/chunks/app/(situs)/open-trip/%5Bslug%5D/page-….js.
 *
 * Sebagian perantara jaringan (proxy kantor, pemindai tautan) menulis ulang alamat
 * itu ke bentuk yang setara: tanda kurung menjadi %28…%29, atau heksa menjadi huruf
 * kecil (%5b). Server berkas statis Next.js tidak mengenali bentuk campuran itu dan
 * menjawab 404, sehingga halaman detail trip kehilangan skripnya.
 *
 * Di sini alamat seperti itu dikembalikan ke bentuk bakunya sebelum dicari di disk.
 * Alamat yang sudah baku dilewatkan tanpa diubah.
 */
export function proxy(req: NextRequest) {
  const asli = req.nextUrl.pathname;
  let baku: string;
  try {
    baku = asli
      .split("/")
      .map((bagian) => encodeURIComponent(decodeURIComponent(bagian)))
      .join("/");
  } catch {
    return NextResponse.next(); // enkode rusak: biarkan Next.js yang menjawab
  }
  if (baku === asli) return NextResponse.next();
  const tujuan = req.nextUrl.clone();
  tujuan.pathname = baku;
  return NextResponse.rewrite(tujuan);
}

export const config = { matcher: "/_next/static/chunks/app/:path*" };
