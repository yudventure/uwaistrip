/**
 * Mengubah hasil `npm run build:standalone` menjadi folder yang bisa dijalankan
 * langsung oleh Hostinger (pola yang sama dengan Bakoeria).
 *
 *   node scripts/package.mjs            siapkan .next/standalone
 *   node scripts/package.mjs --archive  juga tulis dist/app.tar.gz dan dist/app.zip
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const standalone = join(root, ".next", "standalone");
if (!existsSync(join(standalone, "server.js"))) {
  console.error("Tidak ada .next/standalone/server.js. Jalankan `npm run build:standalone` dulu.");
  process.exit(1);
}
const size = (p) => (!existsSync(p) ? 0 : statSync(p).isDirectory() ? readdirSync(p).reduce((n, e) => n + size(join(p, e)), 0) : statSync(p).size);
const mb = (b) => `${(b / 1048576).toFixed(1)} MB`;

/* Satu proses Node tanpa CDN di depannya: public/ dan .next/static harus ada
   di samping server, kalau tidak situs tampil tanpa gaya, font, dan logo. */
cpSync(join(root, "public"), join(standalone, "public"), { recursive: true });
cpSync(join(root, ".next", "static"), join(standalone, ".next", "static"), { recursive: true });

/* /version.json: commit yang sedang tayang, untuk memastikan deploy sudah mendarat. */
let commit = (process.env.GITHUB_SHA ?? "").trim();
if (!commit) {
  try {
    commit = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    commit = "";
  }
}
writeFileSync(join(standalone, "public", "version.json"), JSON.stringify({ commit, short: commit.slice(0, 7), builtAt: new Date().toISOString() }, null, 2) + "\n");

/* images.unoptimized: biner sharp tidak pernah dipanggil, dibuang supaya kecil. */
for (const dead of ["@img", "sharp"]) rmSync(join(standalone, "node_modules", dead), { recursive: true, force: true });

/* package.json yang jujur untuk folder ini: dependensi runtime berversi persis,
   `start` menjalankan server, `build` tidak membangun apa-apa lagi. Daftar
   dependensi tidak boleh kosong: npm install akan menghapus node_modules. */
const asal = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const RUNTIME = ["next", "react", "react-dom", "mysql2", "nodemailer"];
const pinned = Object.fromEntries(
  RUNTIME.map((n) => {
    const meta = join(root, "node_modules", n, "package.json");
    return [n, existsSync(meta) ? JSON.parse(readFileSync(meta, "utf8")).version : asal.dependencies[n]];
  }),
);
writeFileSync(
  join(standalone, "package.json"),
  JSON.stringify(
    {
      name: asal.name,
      version: asal.version,
      private: true,
      engines: asal.engines,
      scripts: { build: "echo Sudah dibangun - tidak ada yang perlu dibangun di sini", start: "node server.js" },
      dependencies: pinned,
    },
    null,
    2,
  ) + "\n",
);
rmSync(join(standalone, ".npmrc"), { force: true });
rmSync(join(standalone, ".env"), { force: true });

for (const wajib of ["server.js", ".next/static", "public/brand", "public/fonts", "public/version.json"]) {
  if (!existsSync(join(standalone, wajib))) {
    console.error(`Gagal: ${wajib} tidak ada di .next/standalone.`);
    process.exit(1);
  }
}
writeFileSync(join(standalone, "BUILD-INFO.txt"), `Dibuat : ${new Date().toISOString()}\nCommit : ${commit || "tidak diketahui"}\nJalankan dengan: node server.js\nPORT dan HOSTNAME dibaca dari lingkungan.\n`);
console.log(`.next/standalone siap, ${mb(size(standalone))}`);

if (process.argv.includes("--archive")) {
  const dist = join(root, "dist");
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });
  execFileSync("tar", ["-czf", join(dist, "app.tar.gz"), "-C", standalone, "."], { stdio: "inherit" });
  try {
    execFileSync("zip", ["-qr", join(dist, "app.zip"), "."], { cwd: standalone, stdio: "inherit" });
  } catch {
    console.warn("zip tidak tersedia; hanya app.tar.gz yang dibuat.");
  }
  console.log(`dist/app.tar.gz, ${mb(size(join(dist, "app.tar.gz")))}`);
}
