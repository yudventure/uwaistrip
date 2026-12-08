import { PERAN, rapikanPeran } from "@/lib/peran";
import { emailSah, hashSandi, publik, rapikanEmail, SANDI_MIN, semuaAkun, ubahAkun } from "@/lib/server/akun";
import { badan, gagal, ok, wajib } from "@/lib/server/rute";

/** Akun tim dan perannya. Hanya developer dan pemilik. */
export async function GET() {
  const a = await wajib("pengguna");
  if (a instanceof Response) return a;
  return ok({ akun: (await semuaAkun()).map(publik) });
}

export async function POST(req: Request) {
  const a = await wajib("pengguna");
  if (a instanceof Response) return a;
  const o = await badan(req);
  const email = rapikanEmail(o.email);
  const nama = typeof o.nama === "string" ? o.nama.trim().slice(0, 80) : "";
  const sandi = typeof o.sandi === "string" ? o.sandi : "";
  if (!nama) return gagal("Isi nama.");
  if (!emailSah(email)) return gagal("Email tidak sah.");
  if (sandi.length < SANDI_MIN) return gagal(`Kata sandi awal minimal ${SANDI_MIN} karakter.`);
  if (!PERAN.includes(o.peran as never)) return gagal("Pilih peran.");
  if (o.peran === "developer" && a.peran !== "developer") return gagal("Hanya developer yang bisa menambah developer.", 403);
  let ada = false;
  const hash = await hashSandi(sandi);
  await ubahAkun((d) => {
    if (d.some((x) => x.email === email)) {
      ada = true;
      return d;
    }
    return [...d, { email, nama, peran: rapikanPeran(o.peran), aktif: true, sandi: hash, versi: 1, dibuat: new Date().toISOString() }];
  });
  if (ada) return gagal("Email itu sudah punya akun.", 409);
  return ok({ dibuat: true }, 201);
}

/** Mengubah peran, nama, status aktif, atau mengatur ulang sandi akun lain. */
export async function PATCH(req: Request) {
  const a = await wajib("pengguna");
  if (a instanceof Response) return a;
  const o = await badan(req);
  const email = rapikanEmail(o.email);
  const daftar = await semuaAkun();
  const target = daftar.find((x) => x.email === email);
  if (!target) return gagal("Akun tidak ditemukan.", 404);
  if (target.peran === "developer" && a.peran !== "developer") return gagal("Akun developer hanya bisa diubah developer.", 403);
  if (email === a.email && (o.aktif === false || (o.peran && o.peran !== a.peran))) return gagal("Tidak bisa menonaktifkan atau menurunkan peran akun sendiri.");
  if (o.peran === "developer" && a.peran !== "developer") return gagal("Hanya developer yang bisa memberi peran developer.", 403);
  const sandiBaru = typeof o.sandi === "string" && o.sandi ? o.sandi : "";
  if (sandiBaru && sandiBaru.length < SANDI_MIN) return gagal(`Kata sandi minimal ${SANDI_MIN} karakter.`);
  const hash = sandiBaru ? await hashSandi(sandiBaru) : "";
  await ubahAkun((d) =>
    d.map((x) =>
      x.email !== email
        ? x
        : {
            ...x,
            nama: typeof o.nama === "string" && o.nama.trim() ? o.nama.trim().slice(0, 80) : x.nama,
            peran: o.peran ? rapikanPeran(o.peran) : x.peran,
            aktif: typeof o.aktif === "boolean" ? o.aktif : x.aktif,
            ...(hash ? { sandi: hash, versi: x.versi + 1 } : {}),
            ...(o.aktif === false ? { versi: x.versi + 1 } : {}),
          },
    ),
  );
  return ok({ disimpan: true, akun: publik({ ...target }) });
}

export async function DELETE(req: Request) {
  const a = await wajib("pengguna");
  if (a instanceof Response) return a;
  const o = await badan(req);
  const email = rapikanEmail(o.email);
  if (email === a.email) return gagal("Tidak bisa menghapus akun sendiri.");
  const target = (await semuaAkun()).find((x) => x.email === email);
  if (!target) return gagal("Akun tidak ditemukan.", 404);
  if (target.peran === "developer" && a.peran !== "developer") return gagal("Akun developer hanya bisa dihapus developer.", 403);
  await ubahAkun((d) => d.filter((x) => x.email !== email));
  return ok({ dihapus: true });
}
