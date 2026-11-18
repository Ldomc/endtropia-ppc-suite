import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Endtropia Hub — WooCommerce KPI & Commerce Intelligence",
  description:
    "Panel multitienda de métricas KPI de pedidos WooCommerce, atribución, pasarelas, CPA por marketplace y catálogo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
