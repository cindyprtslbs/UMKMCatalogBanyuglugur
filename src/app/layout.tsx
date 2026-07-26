import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import '../styles/tailwind.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Katalog UMKM — Desa Banyuglugur',
  description:
    'Temukan produk-produk unggulan UMKM Desa Banyuglugur — makanan khas, kerajinan tangan, hasil pertanian, dan jasa lokal berkualitas.',
  icons: {
    icon: [{ url: '/favicon.ico', type: 'image/x-icon' }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // CATATAN: script analitik pihak ketiga (static.rocket.new / appanalytics.rocket.new)
  // dari versi sebelumnya SENGAJA DIHAPUS di sini. Script itu peninggalan
  // platform pembuat awal (AI page builder) dan mengirim data pengunjung
  // ke server pihak ketiga tanpa kamu sadari/setujui. Kalau butuh analitik,
  // pasang solusi yang kamu pilih & pahami sendiri (misal Google Analytics,
  // Plausible, dst).
  return (
    <html lang="id" className={plusJakartaSans.variable}>
      <body className={plusJakartaSans.className}>{children}</body>
    </html>
  );
}
