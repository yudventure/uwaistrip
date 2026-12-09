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
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  openGraph: { type: "website", locale: "id_ID", siteName: "Uwais Raja Ampat Trip", images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Uwais Raja Ampat Trip — Raja Ampat Seutuhnya" }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#053264", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    /* data-scroll-behavior: Next mematikan gulir halus sesaat ketika berpindah halaman, supaya
       halaman baru selalu mulai dari paling atas (tanpa ini berhenti di bawah kepala situs). */
    <html lang="id" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
