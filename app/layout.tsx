import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lapor Air Asrama — Telkom University",
  description:
    "Layanan pengaduan kualitas air di asrama Telkom University. Laporkan air keruh, berbau, berwarna, atau tidak mengalir.",
};

export const viewport: Viewport = {
  themeColor: "#fafaf8",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="font-sans">{children}</body>
    </html>
  );
}
