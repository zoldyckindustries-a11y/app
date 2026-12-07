import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ZapLens — Plataforma de Análise e Jornada",
  description: "Área exclusiva do cliente ZapLens.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ZapLens",
  },
  // Área logada não deve aparecer em busca.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#121212",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="min-h-dvh bg-base font-inter antialiased">{children}</body>
    </html>
  );
}
