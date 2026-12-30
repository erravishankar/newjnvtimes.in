'use client';

import dynamic from 'next/dynamic';

/**
 * Lazy-loaded global Command Palette so heavy search/modal JS stays out
 * of the initial route bundle (improves First Load JS & INP).
 */
export const LazyCommandPalette = dynamic(
  () => import('./CommandPalette').then((m) => m.CommandPalette),
  {
    ssr: false,
    loading: () => null
  }
);

/**
 * Lazy-loaded Analytics / AdSense script container (runs post-hydration).
 */
export const LazyAnalytics = dynamic(
  () => import('./Analytics').then((m) => m.Analytics),
  {
    ssr: false,
    loading: () => null
  }
);
