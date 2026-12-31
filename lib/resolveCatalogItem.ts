/* ==========================================================================
   Shared Authoritative Catalog Item Resolver (/lib/resolveCatalogItem.ts)
   - Resolves courses & products from Firestore (`courses` / `products`),
     falling back to static catalogs (`data/courseCatalog.ts` and
     `data/courses-catalog.ts`).
   - Strictly parses price (`price ?? priceInr ?? salePrice ?? amount`) and
     NEVER coerces missing/invalid prices to 0.
   ========================================================================== */

import { getCourseSeedBySlug } from '../data/courseCatalog';
import { getCourseBySlug } from '../data/courses-catalog';
import type { AdminFirestoreLike } from './firebase-admin';

export interface ResolvedCatalogItem {
  itemId: string;
  itemType: 'course' | 'product';
  slug: string;
  title: string;
  unitPrice: number;
  mrp: number;
  imageUrl: string;
  stock: number | null;
  active: boolean;
  description?: string;
}

function parseStrictPrice(d: Record<string, unknown>, itemId: string): number {
  const rawPrice = d.price ?? d.priceInr ?? d.salePrice ?? d.amount;
  if (rawPrice === undefined || rawPrice === null || rawPrice === '') {
    throw new Error(`Invalid price for item ${itemId}`);
  }
  const unitPrice = Number(rawPrice);
  if (!Number.isFinite(unitPrice) || unitPrice < 0) {
    throw new Error(`Invalid price for item ${itemId}`);
  }
  return Number(unitPrice.toFixed(2));
}

function fromStaticCourse(itemId: string): ResolvedCatalogItem | null {
  const seed = getCourseSeedBySlug(itemId);
  if (seed) {
    const unitPrice = parseStrictPrice(
      { price: seed.price },
      itemId
    );
    const mrp = Number(seed.mrp ?? unitPrice);
    return {
      itemId: seed.id,
      itemType: 'course',
      slug: seed.slug,
      title: seed.title,
      unitPrice,
      mrp: Number.isFinite(mrp) && mrp >= unitPrice ? mrp : unitPrice,
      imageUrl: seed.thumbnailUrl || '',
      stock: null,
      active: seed.active !== false,
      description: seed.summary
    };
  }

  const legacy = getCourseBySlug(itemId);
  if (legacy) {
    const unitPrice = parseStrictPrice(
      { priceInr: legacy.priceInr },
      itemId
    );
    const mrp = Number(legacy.mrpInr ?? unitPrice);
    return {
      itemId: legacy.slug,
      itemType: 'course',
      slug: legacy.slug,
      title: legacy.titleEn,
      unitPrice,
      mrp: Number.isFinite(mrp) && mrp >= unitPrice ? mrp : unitPrice,
      imageUrl: '',
      stock: null,
      active: true,
      description: legacy.subtitleEn
    };
  }

  return null;
}

export async function resolveCatalogItem(
  db: AdminFirestoreLike | null,
  input: { itemId: string; itemType?: 'course' | 'product' }
): Promise<ResolvedCatalogItem | null> {
  const cleanId = input.itemId.trim().slice(0, 100);
  if (!cleanId) return null;

  const preferredOrder: ('course' | 'product')[] =
    input.itemType === 'product'
      ? ['product', 'course']
      : input.itemType === 'course'
        ? ['course', 'product']
        : ['course', 'product'];

  if (db) {
    for (const candidateType of preferredOrder) {
      const col = candidateType === 'product' ? 'products' : 'courses';
      const snap = await db.collection(col).doc(cleanId).get().catch(() => null);
      if (snap && snap.exists) {
        const d = (snap.data?.() || {}) as Record<string, unknown>;
        const unitPrice = parseStrictPrice(d, cleanId);
        const rawMrp = d.mrp ?? d.mrpInr ?? unitPrice;
        const parsedMrp = Number(rawMrp);
        const mrp =
          Number.isFinite(parsedMrp) && parsedMrp >= unitPrice ? parsedMrp : unitPrice;
        const stock =
          candidateType === 'product' && d.stock !== undefined && d.stock !== null
            ? Math.max(0, Math.floor(Number(d.stock)))
            : null;
        const active =
          d.active !== false && (stock === null || stock > 0);
        return {
          itemId: snap.id || cleanId,
          itemType: candidateType,
          slug: String(d.slug || snap.id || cleanId),
          title: String(d.title || d.titleEn || cleanId).trim().slice(0, 120),
          unitPrice,
          mrp,
          imageUrl: String(d.thumbnailUrl || d.imageUrl || d.image || ''),
          stock,
          active,
          description:
            typeof d.summary === 'string'
              ? d.summary
              : typeof d.description === 'string'
                ? d.description
                : undefined
        };
      }
    }
  }

  // Static fallback for courses (Spark $0/month safe & offline resilient)
  if (input.itemType !== 'product') {
    return fromStaticCourse(cleanId);
  }
  return null;
}
