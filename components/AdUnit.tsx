'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export type AdVariant = 'banner' | 'in-feed' | 'rectangle';

interface AdUnitProps {
  slot: string;
  variant?: AdVariant;
  className?: string;
  label?: string;
}

const MIN_HEIGHT: Record<AdVariant, number> = {
  banner: 96,
  'in-feed': 112,
  rectangle: 250
};

/**
 * Non-intrusive, zero-CLS responsive AdSense slot component.
 * Reserves exact minimum height before script load so layout never shifts.
 */
export function AdUnit({
  slot,
  variant = 'in-feed',
  className = '',
  label = 'Sponsored'
}: AdUnitProps) {
  const rawClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '';
  const client = rawClient.startsWith('ca-pub-') && !rawClient.includes('XXXXXXXX') ? rawClient : '';
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!client || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // Ignore AdBlock / script-not-ready errors gracefully
    }
  }, [client]);

  const minHeight = MIN_HEIGHT[variant];

  return (
    <aside
      aria-label={label}
      className={`ad-slot-shell glass ${className}`.trim()}
      style={{ minHeight }}
    >
      <span className="ad-slot-label">{label}</span>
      {client ? (
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', minHeight: minHeight - 24 }}
          data-ad-client={client}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <div className="ad-slot-placeholder">
          Ad Slot Reserved ({slot}) · Zero-CLS {minHeight}px
        </div>
      )}
    </aside>
  );
}
