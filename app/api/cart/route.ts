import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb, type AdminFirestoreLike } from '../../../lib/firebase-admin';
import { resolveCatalogItem } from '../../../lib/resolveCatalogItem';

export const dynamic = 'force-dynamic';

export interface CartItemRef {
  itemId: string;
  itemType: 'course' | 'product';
  quantity: number;
}

export interface ResolvedCartItem extends CartItemRef {
  slug: string;
  title: string;
  unitPrice: number;
  price: number;
  lineTotal: number;
  mrp: number;
  stock: number | null;
  active: boolean;
  imageUrl: string;
  image: string;
}

export interface UnavailableCartItem {
  itemId: string;
  itemType: 'course' | 'product';
  reason: string;
}

const MAX_CART_ITEMS = 20;

function sanitizeItems(raw: unknown): CartItemRef[] {
  if (!Array.isArray(raw)) return [];
  const map = new Map<string, CartItemRef>();
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const e = entry as Record<string, unknown>;
    const itemId = typeof e.itemId === 'string' ? e.itemId.trim().slice(0, 100) : '';
    const itemType = e.itemType === 'product' ? 'product' : 'course';
    const qty = Math.min(10, Math.max(1, Math.floor(Number(e.quantity) || 1)));
    if (!itemId) continue;
    const key = `${itemType}:${itemId}`;
    const existing = map.get(key);
    if (existing) {
      existing.quantity = Math.min(10, existing.quantity + qty);
    } else if (map.size < MAX_CART_ITEMS) {
      map.set(key, { itemId, itemType, quantity: qty });
    }
  }
  return Array.from(map.values());
}

function mergeItems(remote: CartItemRef[], local: CartItemRef[]): CartItemRef[] {
  const map = new Map<string, CartItemRef>();
  for (const r of remote) {
    map.set(`${r.itemType}:${r.itemId}`, { ...r });
  }
  for (const l of local) {
    const key = `${l.itemType}:${l.itemId}`;
    const existing = map.get(key);
    if (existing) {
      existing.quantity = Math.min(10, Math.max(existing.quantity, l.quantity));
    } else if (map.size < MAX_CART_ITEMS) {
      map.set(key, { ...l });
    }
  }
  return Array.from(map.values());
}

async function hydrateCartItems(
  db: AdminFirestoreLike | null,
  items: CartItemRef[]
): Promise<{
  activeItems: CartItemRef[];
  resolved: ResolvedCartItem[];
  unavailableItems: UnavailableCartItem[];
  subtotal: number;
  itemCount: number;
  hasPhysicalItems: boolean;
}> {
  if (items.length === 0) {
    return {
      activeItems: [],
      resolved: [],
      unavailableItems: [],
      subtotal: 0,
      itemCount: 0,
      hasPhysicalItems: false
    };
  }

  const settled = await Promise.all(
    items.map(async (item) => {
      try {
        const catalogItem = await resolveCatalogItem(db, {
          itemId: item.itemId,
          itemType: item.itemType
        });
        return { item, catalogItem, error: null as string | null };
      } catch (err) {
        return {
          item,
          catalogItem: null,
          error: err instanceof Error ? err.message : 'invalid_price'
        };
      }
    })
  );

  const activeItems: CartItemRef[] = [];
  const resolved: ResolvedCartItem[] = [];
  const unavailableItems: UnavailableCartItem[] = [];

  for (const entry of settled) {
    const { item, catalogItem, error } = entry;
    if (error || !catalogItem) {
      unavailableItems.push({
        itemId: item.itemId,
        itemType: item.itemType,
        reason: error ? 'invalid_price' : 'not_found'
      });
      continue;
    }

    if (!catalogItem.active) {
      unavailableItems.push({
        itemId: item.itemId,
        itemType: item.itemType,
        reason: catalogItem.stock === 0 ? 'out_of_stock' : 'inactive'
      });
      continue;
    }

    const quantity =
      catalogItem.stock !== null
        ? Math.min(item.quantity, Math.max(1, catalogItem.stock))
        : item.quantity;
    const lineTotal = Number((catalogItem.unitPrice * quantity).toFixed(2));

    activeItems.push({
      itemId: catalogItem.itemId,
      itemType: catalogItem.itemType,
      quantity
    });

    resolved.push({
      itemId: catalogItem.itemId,
      itemType: catalogItem.itemType,
      quantity,
      slug: catalogItem.slug,
      title: catalogItem.title,
      unitPrice: catalogItem.unitPrice,
      price: catalogItem.unitPrice,
      lineTotal,
      mrp: catalogItem.mrp,
      stock: catalogItem.stock,
      active: true,
      imageUrl: catalogItem.imageUrl,
      image: catalogItem.imageUrl
    });
  }

  const subtotal = Number(
    resolved.reduce((sum, x) => sum + x.lineTotal, 0).toFixed(2)
  );
  const itemCount = resolved.reduce((sum, x) => sum + x.quantity, 0);
  const hasPhysicalItems = resolved.some((x) => x.itemType === 'product');

  return {
    activeItems,
    resolved,
    unavailableItems,
    subtotal,
    itemCount,
    hasPhysicalItems
  };
}

async function getSignedInUid(): Promise<string | null> {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) return null;
  const adminAuth = await getAdminAuth();
  if (!adminAuth) return null;
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    return decoded.uid;
  } catch {
    return null;
  }
}

export async function GET() {
  const uid = await getSignedInUid();
  const db = await getAdminDb();
  if (!uid || !db) {
    return NextResponse.json(
      {
        ok: true,
        signedIn: Boolean(uid),
        items: [],
        resolved: [],
        unavailableItems: [],
        subtotal: 0,
        itemCount: 0,
        hasPhysicalItems: false
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const snap = await db.collection('carts').doc(uid).get().catch(() => null);
  const items = sanitizeItems(snap && snap.exists ? snap.data?.()?.items : []);
  const hydrated = await hydrateCartItems(db, items);

  return NextResponse.json(
    {
      ok: true,
      signedIn: true,
      items: hydrated.activeItems,
      resolved: hydrated.resolved,
      unavailableItems: hydrated.unavailableItems,
      subtotal: hydrated.subtotal,
      itemCount: hydrated.itemCount,
      hasPhysicalItems: hydrated.hasPhysicalItems
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    items?: unknown;
    merge?: boolean;
  };
  const incoming = sanitizeItems(body.items);
  const uid = await getSignedInUid();
  const db = await getAdminDb();

  let finalItems = incoming;
  if (uid && db) {
    const cartRef = db.collection('carts').doc(uid);
    if (body.merge) {
      const existingSnap = await cartRef.get().catch(() => null);
      const remoteItems = sanitizeItems(
        existingSnap && existingSnap.exists ? existingSnap.data?.()?.items : []
      );
      finalItems = mergeItems(remoteItems, incoming);
    }
  }

  const hydrated = await hydrateCartItems(db, finalItems);

  if (uid && db) {
    await db
      .collection('carts')
      .doc(uid)
      .set(
        {
          userId: uid,
          items: hydrated.activeItems,
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      );
  }

  return NextResponse.json(
    {
      ok: true,
      signedIn: Boolean(uid),
      items: hydrated.activeItems,
      resolved: hydrated.resolved,
      unavailableItems: hydrated.unavailableItems,
      subtotal: hydrated.subtotal,
      itemCount: hydrated.itemCount,
      hasPhysicalItems: hydrated.hasPhysicalItems
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
