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
  slug?: string;
  title: string;
  unitPrice: number;
  price: number;
  lineTotal: number;
  mrp?: number;
  stock: number | null;
  active: boolean;
  imageUrl?: string;
  image: string;
}

export interface UnavailableCartItem {
  itemId: string;
  itemType: 'course' | 'product';
  reason: string;
}

interface CartContextValue {
  items: CartItemRef[];
  resolvedItems: ResolvedCartItem[];
  unavailableItems: UnavailableCartItem[];
  totalCount: number;
  itemCount: number;
  subtotal: number;
  hasPhysicalItems: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (itemId: string, itemType: 'course' | 'product', quantity?: number) => void;
  updateQuantity: (itemId: string, itemType: 'course' | 'product', quantity: number) => void;
  removeItem: (itemId: string, itemType: 'course' | 'product') => void;
  clearCart: () => void;
  refreshCart: () => Promise<ResolvedCartItem[]>;
  syncing: boolean;
  isHydrating: boolean;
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
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(
        items.slice(0, MAX_ITEMS).map((x) => ({
          itemId: x.itemId,
          itemType: x.itemType,
          quantity: x.quantity
        }))
      )
    );
  } catch {
    // ignore quota errors
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItemRef[]>([]);
  const [resolvedItems, setResolvedItems] = useState<ResolvedCartItem[]>([]);
  const [unavailableItems, setUnavailableItems] = useState<UnavailableCartItem[]>([]);
  const [serverSubtotal, setServerSubtotal] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isHydrating, setIsHydrating] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const itemsRef = useRef<CartItemRef[]>([]);
  itemsRef.current = items;

  const syncWithServer = useCallback(
    async (nextItems: CartItemRef[], merge = false): Promise<ResolvedCartItem[]> => {
      setIsHydrating(true);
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
            unavailableItems?: UnavailableCartItem[];
            subtotal?: number;
          };
          if (Array.isArray(json.items)) {
            setItems(json.items);
            writeLocalCart(json.items);
          }
          const nextResolved = Array.isArray(json.resolved) ? json.resolved : [];
          setResolvedItems(nextResolved);
          setUnavailableItems(
            Array.isArray(json.unavailableItems) ? json.unavailableItems : []
          );
          if (typeof json.subtotal === 'number' && Number.isFinite(json.subtotal)) {
            setServerSubtotal(json.subtotal);
          } else {
            setServerSubtotal(null);
          }
          return nextResolved;
        }
      } catch {
        // keep local state on offline
      } finally {
        setIsHydrating(false);
      }
      return [];
    },
    []
  );

  const refreshCart = useCallback(async () => {
    const local = readLocalCart();
    const current = itemsRef.current.length > 0 ? itemsRef.current : local;
    return syncWithServer(current, Boolean(user));
  }, [syncWithServer, user]);

  // Initial load + union-merge on login
  useEffect(() => {
    const local = readLocalCart();
    setItems(local);
    void syncWithServer(local, Boolean(user));
  }, [user, syncWithServer]);

  const scheduleSync = useCallback(
    (next: CartItemRef[]) => {
      writeLocalCart(next);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        void syncWithServer(next, false);
      }, 300);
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
        writeLocalCart(next);
        if (debounceRef.current) clearTimeout(debounceRef.current);
        void syncWithServer(next, false);
        return next;
      });
      setDrawerOpen(true);
    },
    [syncWithServer]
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
      setResolvedItems((prev) =>
        prev.map((x) =>
          x.itemId === itemId && x.itemType === itemType
            ? {
                ...x,
                quantity: clamped,
                lineTotal: Number((x.unitPrice * clamped).toFixed(2))
              }
            : x
        )
      );
      setServerSubtotal(null);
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
      setServerSubtotal(null);
    },
    [scheduleSync]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setResolvedItems([]);
    setUnavailableItems([]);
    setServerSubtotal(0);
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

  const itemCount = items.reduce((s, x) => s + x.quantity, 0);
  const computedSubtotal = Number(
    resolvedItems.reduce((s, x) => s + (x.unitPrice ?? x.price) * x.quantity, 0).toFixed(2)
  );
  const subtotal = serverSubtotal !== null ? serverSubtotal : computedSubtotal;
  const hasPhysicalItems = items.some((x) => x.itemType === 'product');

  return (
    <CartContext.Provider
      value={{
        items,
        resolvedItems,
        unavailableItems,
        totalCount: itemCount,
        itemCount,
        subtotal,
        hasPhysicalItems,
        drawerOpen,
        setDrawerOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
        syncing: isHydrating,
        isHydrating
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
