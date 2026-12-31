'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode
} from 'react';
import { useAuth } from './AuthProvider';

export interface CartItemRef {
  itemId: string;
  itemType: 'course' | 'product';
  quantity: number;
}

export interface ResolvedCartItem extends CartItemRef {
  title: string;
  price: number;
  stock: number | null;
  active: boolean;
  image: string;
}

interface CartContextValue {
  items: CartItemRef[];
  resolvedItems: ResolvedCartItem[];
  totalCount: number;
  subtotal: number;
  hasPhysicalItems: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (itemId: string, itemType: 'course' | 'product', quantity?: number) => void;
  updateQuantity: (itemId: string, itemType: 'course' | 'product', quantity: number) => void;
  removeItem: (itemId: string, itemType: 'course' | 'product') => void;
  clearCart: () => void;
  syncing: boolean;
}

const CART_STORAGE_KEY = 'jnv_cart_v1';
const MAX_ITEMS = 20;

const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}

function readLocalCart(): CartItemRef[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x) => x && typeof x.itemId === 'string')
      .slice(0, MAX_ITEMS)
      .map((x) => ({
        itemId: String(x.itemId).trim(),
        itemType: x.itemType === 'product' ? 'product' : 'course',
        quantity: Math.min(10, Math.max(1, Math.floor(Number(x.quantity) || 1)))
      }));
  } catch {
    return [];
  }
}

function writeLocalCart(items: CartItemRef[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
  } catch {
    // ignore quota errors
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItemRef[]>([]);
  const [resolvedItems, setResolvedItems] = useState<ResolvedCartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initializedRef = useRef(false);

  const syncWithServer = useCallback(async (nextItems: CartItemRef[], merge = false) => {
    setSyncing(true);
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: nextItems, merge })
      });
      if (res.ok) {
        const json = (await res.json()) as {
          items?: CartItemRef[];
          resolved?: ResolvedCartItem[];
        };
        if (Array.isArray(json.items)) {
          setItems(json.items);
          writeLocalCart(json.items);
        }
        if (Array.isArray(json.resolved)) {
          setResolvedItems(json.resolved);
        }
      }
    } catch {
      // keep local state on offline
    } finally {
      setSyncing(false);
    }
  }, []);

  // Initial load + union-merge on login
  useEffect(() => {
    const local = readLocalCart();
    setItems(local);
    initializedRef.current = true;
    void syncWithServer(local, Boolean(user));
  }, [user, syncWithServer]);

  const scheduleSync = useCallback(
    (next: CartItemRef[]) => {
      writeLocalCart(next);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        void syncWithServer(next, false);
      }, 500);
    },
    [syncWithServer]
  );

  const addItem = useCallback(
    (itemId: string, itemType: 'course' | 'product', quantity = 1) => {
      setItems((prev) => {
        const idx = prev.findIndex((x) => x.itemId === itemId && x.itemType === itemType);
        let next: CartItemRef[];
        if (idx >= 0) {
          next = prev.map((x, i) =>
            i === idx ? { ...x, quantity: Math.min(10, x.quantity + quantity) } : x
          );
        } else {
          if (prev.length >= MAX_ITEMS) return prev;
          next = [...prev, { itemId, itemType, quantity: Math.min(10, Math.max(1, quantity)) }];
        }
        scheduleSync(next);
        return next;
      });
      setDrawerOpen(true);
    },
    [scheduleSync]
  );

  const updateQuantity = useCallback(
    (itemId: string, itemType: 'course' | 'product', quantity: number) => {
      const clamped = Math.min(10, Math.max(1, Math.floor(quantity)));
      setItems((prev) => {
        const next = prev.map((x) =>
          x.itemId === itemId && x.itemType === itemType ? { ...x, quantity: clamped } : x
        );
        scheduleSync(next);
        return next;
      });
    },
    [scheduleSync]
  );

  const removeItem = useCallback(
    (itemId: string, itemType: 'course' | 'product') => {
      setItems((prev) => {
        const next = prev.filter((x) => !(x.itemId === itemId && x.itemType === itemType));
        scheduleSync(next);
        return next;
      });
      setResolvedItems((prev) =>
        prev.filter((x) => !(x.itemId === itemId && x.itemType === itemType))
      );
    },
    [scheduleSync]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setResolvedItems([]);
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(CART_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    void syncWithServer([], false);
  }, [syncWithServer]);

  const totalCount = items.reduce((s, x) => s + x.quantity, 0);
  const subtotal = resolvedItems.reduce((s, x) => s + x.price * x.quantity, 0);
  const hasPhysicalItems = items.some((x) => x.itemType === 'product');

  return (
    <CartContext.Provider
      value={{
        items,
        resolvedItems,
        totalCount,
        subtotal,
        hasPhysicalItems,
        drawerOpen,
        setDrawerOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        syncing
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
