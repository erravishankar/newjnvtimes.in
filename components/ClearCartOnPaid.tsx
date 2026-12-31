'use client';

import { useEffect } from 'react';
import { useCart } from './CartProvider';

export function ClearCartOnPaid({ status }: { status: string }) {
  const { clearCart } = useCart();

  useEffect(() => {
    if (status === 'paid') {
      try {
        localStorage.removeItem('jnv_cart_v1');
      } catch {
        // ignore
      }
      clearCart();
    }
  }, [status, clearCart]);

  return null;
}
