'use client';

import { useEffect } from 'react';

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    if (process.env.NODE_ENV !== 'production') return;

    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') return;

    if (window.matchMedia && window.matchMedia('print').matches) return;

    const register = () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .catch(() => {
          // Non-fatal: app functions identically without Service Worker
        });
    };

    if (document.readyState === 'complete') {
      register();
    } else {
      window.addEventListener('load', register, { once: true });
      return () => window.removeEventListener('load', register);
    }
  }, []);

  return null;
}

/**
 * Manually clears all versioned jnvtimes-* caches and triggers SW refresh.
 * Returns the number of deleted cache buckets.
 */
export async function clearJnvTimesCaches(): Promise<number> {
  if (typeof window === 'undefined') return 0;
  let cleared = 0;
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      const targets = keys.filter((k) => k.startsWith('jnvtimes-'));
      await Promise.all(targets.map((k) => caches.delete(k)));
      cleared = targets.length;
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        regs.map(async (reg) => {
          reg.active?.postMessage({ type: 'CLEAR_CACHE' });
          await reg.update();
        })
      );
    }
  } catch {
    // ignore storage errors
  }
  return cleared;
}
