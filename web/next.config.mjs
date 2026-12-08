import path from "node:path";
import { fileURLToPath } from "node:url";

/* Akar proyek dikunci ke folder ini. Tanpa ini, package-lock.json di akar repo
   membuat Next.js mengira akar repo adalah akar proyek. */
const akar = path.dirname(fileURLToPath(import.meta.url));

/** @type {import("next").NextConfig} */
const config = {
  // Build biasa (.next) untuk Hostinger yang membangun dari web/. `standalone`
  // hanya untuk build dari akar repo (npm run build di akar). Lihat DEPLOY.md.
  output: process.env.UWAIS_STANDALONE === "1" ? "standalone" : undefined,
  outputFileTracingRoot: akar,
  poweredByHeader: false,
  images: { unoptimized: true },
  trailingSlash: false,
};

export default config;
