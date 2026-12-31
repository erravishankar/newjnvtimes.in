import type { Metadata, Viewport } from 'next';
import './globals.css';
import { LanguageProvider } from './components/LanguageProvider';
import { AuthProvider } from '../components/AuthProvider';
import { CartProvider } from '../components/CartProvider';
import { AuthCornerModal } from '../components/AuthCornerModal';
import { EjnvTutorDrawer } from '../components/EjnvTutorDrawer';
import { EjnvErrorBoundary } from '../components/EjnvErrorBoundary';
import { ServiceWorkerRegister } from '../components/ServiceWorkerRegister';
import { SiteShell } from '../components/SiteShell';
import { LazyAnalytics, LazyCommandPalette } from '../components/DynamicOverlays';

const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '';
const hasRealAdsenseId = adsenseClient.startsWith('ca-pub-') && !adsenseClient.includes('XXXXXXXX');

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
      <head>
        {/* Google Fonts: Google Sans + Plus Jakarta Sans fallback + Noto Sans Devanagari for Hindi */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;600;700&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
        />
        {/* eslint-enable @next/next/no-page-custom-font */}
        {/* Google AdSense verification & Auto-Ads script (activates once real ca-pub- ID is set) */}
        {hasRealAdsenseId ? (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
          />
        ) : null}
      </head>
      <body className="font-sans antialiased">
        <LanguageProvider>
          <AuthProvider>
            <CartProvider>
              <SiteShell>{children}</SiteShell>
              <AuthCornerModal />
              <EjnvErrorBoundary scope="Navo">
                <EjnvTutorDrawer />
              </EjnvErrorBoundary>
              <LazyCommandPalette />
              <LazyAnalytics />
              <ServiceWorkerRegister />
            </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
