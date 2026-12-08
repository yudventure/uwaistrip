import "server-only";
import { cache } from "react";

import { katalogPublik } from "@/lib/server/katalog";
import { situs } from "@/lib/server/pengaturan";

/** Dibaca sekali per permintaan, dipakai bersama layout dan halaman. */
export const muatSitus = cache(situs);
export const muatKatalog = cache(katalogPublik);
