import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { ThemeProvider } from '@/components/ui/ThemeProvider';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL('https://espadaworks.com'),
  title: 'EspadaWorks — Ingeniería Agéntica & Software Autónomo',
  description:
    'Estudio independiente de ingeniería agéntica, Venom y productos IA fundado por Isaac Espada.',
  openGraph: {
    title: 'EspadaWorks — Ingeniería Agéntica & Software Autónomo',
    description:
      'Fábrica autónoma multi-agente (Venom), pre-venta interactiva y productos IA fundado por Isaac Espada.',
    url: 'https://espadaworks.com',
    siteName: 'EspadaWorks',
    images: [{ url: '/brand/espadaworks-avatar-dark.jpg', width: 1024, height: 1024, alt: 'EspadaWorks' }],
    locale: 'es_ES',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'EspadaWorks — Ingeniería Agéntica & Software Autónomo',
    description: 'Ingeniería agéntica de producción y Venom fundado por Isaac Espada.',
    images: ['/brand/espadaworks-avatar-dark.jpg'],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
