import type { Metadata, Viewport } from 'next';
import './globals.css';
import { LanguageProvider } from './components/LanguageProvider';
import { SiteShell } from '../components/SiteShell';
import { LazyAnalytics, LazyCommandPalette } from '../components/DynamicOverlays';

export const metadata: Metadata = {
  metadataBase: new URL('https://jnvtimes.in'),
  title: {
    default: 'JNV Times (jnvtimes.in) — The Pulse of Every Navodayan',
    template: '%s | JNV Times'
  },
  description:
    'Independent digital hub for Jawahar Navodaya Vidyalaya students, alumni, teachers, and aspirants. JNVST updates, PYQs, 648+ JNV directory, daily quiz, and alumni network.',
  alternates: {
    canonical: 'https://jnvtimes.in',
    types: { 'application/rss+xml': 'https://jnvtimes.in/feed.xml' }
  },
  openGraph: {
    type: 'website',
    siteName: 'JNV Times',
    url: 'https://jnvtimes.in',
    images: [{ url: '/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export const viewport: Viewport = {
  themeColor: '#090D16'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <LanguageProvider>
          <SiteShell>{children}</SiteShell>
          <LazyCommandPalette />
          <LazyAnalytics />
        </LanguageProvider>
      </body>
    </html>
  );
}
