import type { Metadata, Viewport } from "next";

import "./globals.css";

const url = (process.env.SITE_URL ?? "").trim().replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: url && url !== "-" ? new URL(url) : undefined,
  title: { default: "Uwais Raja Ampat Trip — Open Trip & Private Trip Raja Ampat", template: "%s | Uwais Raja Ampat Trip" },
  description: "Open trip dan private trip Raja Ampat bersama pemandu lokal. Jadwal pasti berangkat, harga jelas sejak awal, pesan langsung lewat WhatsApp.",
  applicationName: "Uwais Raja Ampat Trip",
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  openGraph: { type: "website", locale: "id_ID", siteName: "Uwais Raja Ampat Trip", images: ["/og-image.png"] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#053264", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
