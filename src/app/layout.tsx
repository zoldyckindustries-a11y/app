import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ZapLens — Dossiê e Investigação",
  description: "Área exclusiva do agente ZapLens.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ZapLens",
  },
  // Área logada não deve aparecer em busca.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0d0d0b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

const THEME_INIT_SCRIPT = `
try {
  var t = localStorage.getItem('zl-theme');
  if (t === 'papel' || t === 'noturno') {
    document.documentElement.setAttribute('data-theme', t);
  }
} catch (e) {}
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" data-theme="noturno" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
