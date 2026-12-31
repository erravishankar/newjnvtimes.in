'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import {
  isAllowedMerchAffiliateUrl,
  type MerchCategory,
  type MerchPlatform
} from '../../../data/navodayanMerch';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

const VALID_CATEGORIES = new Set<MerchCategory>([
  't-shirts',
  'hoodies',
  'gifts',
  'accessories',
  'books'
]);
const VALID_PLATFORMS = new Set<MerchPlatform>(['Amazon', 'Flipkart', 'Meesho', 'Other']);

async function requireAdmin(): Promise<
  | { ok: true; uid: string; db: NonNullable<Awaited<ReturnType<typeof getAdminDb>>> }
  | { ok: false; error: string }
> {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) return { ok: false, error: 'Unauthorized' };

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) return { ok: false, error: 'Server configuration unavailable' };

  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    if (decoded.admin !== true) return { ok: false, error: 'Admin access required' };
    return { ok: true, uid: decoded.uid, db };
  } catch {
    return { ok: false, error: 'Session expired' };
  }
}

export async function upsertPartnerProductAction(formData: FormData): Promise<{
  ok: boolean;
  error?: string;
  id?: string;
}> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  const rawId = String(formData.get('id') || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  const title = String(formData.get('title') || '').trim().slice(0, 120);
  const category = String(formData.get('category') || 't-shirts') as MerchCategory;
  const designTag = String(formData.get('designTag') || 'JNV Proud').trim().slice(0, 40);
  const imageUrl = String(formData.get('imageUrl') || 'https://jnvtimes.in/assets/og-image.svg').trim();
  const priceInr = Number(formData.get('priceInr'));
  const mrpInr = Number(formData.get('mrpInr'));
  const platform = String(formData.get('platform') || 'Amazon') as MerchPlatform;
  const affiliateUrl = String(formData.get('affiliateUrl') || '').trim();
  const featured = formData.get('featured') === 'on';

  if (!rawId || rawId.length < 3) {
    return { ok: false, error: 'Product ID/slug must be at least 3 characters.' };
  }
  if (title.length < 3) {
    return { ok: false, error: 'Product title must be at least 3 characters.' };
  }
  if (!VALID_CATEGORIES.has(category)) {
    return { ok: false, error: 'Invalid category.' };
  }
  if (!VALID_PLATFORMS.has(platform)) {
    return { ok: false, error: 'Invalid platform.' };
  }
  if (!imageUrl.startsWith('https://')) {
    return { ok: false, error: 'Image URL must start with https://' };
  }
  if (!isAllowedMerchAffiliateUrl(affiliateUrl)) {
    return {
      ok: false,
      error: 'Affiliate URL must use https:// and an allowlisted store domain (amazon.in, amzn.to, flipkart.com, fkrt.it, meesho.com).'
    };
  }
  if (!Number.isFinite(priceInr) || priceInr <= 0) {
    return { ok: false, error: 'Price must be greater than 0.' };
  }

  const nowIso = new Date().toISOString();
  await auth.db
    .collection('partnerProducts')
    .doc(rawId)
    .set(
      {
        id: rawId,
        slug: rawId,
        title,
        category,
        designTag,
        imageUrl,
        priceInr: Number(priceInr.toFixed(2)),
        mrpInr: Number.isFinite(mrpInr) && mrpInr > priceInr ? Number(mrpInr.toFixed(2)) : Number(priceInr.toFixed(2)),
        platform,
        affiliateUrl,
        featured,
        active: true,
        updatedAt: nowIso,
        updatedBy: auth.uid
      },
      { merge: true }
    );

  revalidatePath('/admin/store');
  revalidatePath('/store');
  return { ok: true, id: rawId };
}

export async function togglePartnerProductActiveAction(
  id: string,
  nextActive: boolean
): Promise<{ ok: boolean; error?: string }> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  const cleanId = (id || '').trim();
  if (!cleanId) return { ok: false, error: 'Missing product ID' };

  await auth.db
    .collection('partnerProducts')
    .doc(cleanId)
    .set(
      {
        active: Boolean(nextActive),
        updatedAt: new Date().toISOString(),
        updatedBy: auth.uid
      },
      { merge: true }
    );

  revalidatePath('/admin/store');
  revalidatePath('/store');
  return { ok: true };
}

export async function deletePartnerProductAction(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  const cleanId = (id || '').trim();
  if (!cleanId) return { ok: false, error: 'Missing product ID' };

  await auth.db
    .collection('partnerProducts')
    .doc(cleanId)
    .set(
      {
        active: false,
        deletedAt: new Date().toISOString(),
        deletedBy: auth.uid
      },
      { merge: true }
    );

  revalidatePath('/admin/store');
  revalidatePath('/store');
  return { ok: true };
}
