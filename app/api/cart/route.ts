import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getCourseBySlug } from '../../../data/courses-catalog';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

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

async function resolveCartItems(
  db: NonNullable<Awaited<ReturnType<typeof getAdminDb>>>,
  items: CartItemRef[]
): Promise<ResolvedCartItem[]> {
  if (items.length === 0) return [];
  const snaps = await Promise.all(
    items.map((item) => {
      const col = item.itemType === 'product' ? 'products' : 'courses';
      return db
        .collection(col)
        .doc(item.itemId)
        .get()
        .catch(() => null);
    })
  );

  return items.map((item, idx) => {
    const snap = snaps[idx];
    const staticCourse =
      (!snap || !snap.exists) && item.itemType === 'course'
        ? getCourseBySlug(item.itemId)
        : undefined;
    const d =
      snap && snap.exists
        ? snap.data?.() || {}
        : staticCourse
          ? { title: staticCourse.titleEn, price: staticCourse.priceInr, active: true }
          : {};
    const price = Number(d.price ?? 0);
    const stock =
      item.itemType === 'product' && d.stock !== undefined && d.stock !== null
        ? Math.max(0, Math.floor(Number(d.stock)))
        : null;
    const active = Boolean(((snap && snap.exists) || staticCourse) && d.active !== false && price > 0);
    return {
      itemId: item.itemId,
      itemType: item.itemType,
      quantity: stock !== null ? Math.min(item.quantity, Math.max(1, stock)) : item.quantity,
      title: String(d.title || item.itemId),
      price: Number.isFinite(price) && price > 0 ? Number(price.toFixed(2)) : 0,
      stock,
      active,
      image: typeof d.image === 'string' ? d.image : ''
    };
  });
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
      { ok: true, signedIn: Boolean(uid), items: [], resolved: [] },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const snap = await db.collection('carts').doc(uid).get().catch(() => null);
  const items = sanitizeItems(snap && snap.exists ? snap.data?.()?.items : []);
  const resolved = await resolveCartItems(db, items);

  return NextResponse.json(
    { ok: true, signedIn: true, items, resolved },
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

  if (!db) {
    return NextResponse.json(
      { ok: true, signedIn: Boolean(uid), items: incoming, resolved: [] },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  let finalItems = incoming;
  if (uid) {
    const cartRef = db.collection('carts').doc(uid);
    if (body.merge) {
      const existingSnap = await cartRef.get().catch(() => null);
      const remoteItems = sanitizeItems(
        existingSnap && existingSnap.exists ? existingSnap.data?.()?.items : []
      );
      finalItems = mergeItems(remoteItems, incoming);
    }
    await cartRef.set(
      {
        userId: uid,
        items: finalItems,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
  }

  const resolved = await resolveCartItems(db, finalItems);
  return NextResponse.json(
    { ok: true, signedIn: Boolean(uid), items: finalItems, resolved },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
