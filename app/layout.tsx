import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Leboncoin Scraper MVP',
  description: 'Scrape Leboncoin listings and export to n8n with ease.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
