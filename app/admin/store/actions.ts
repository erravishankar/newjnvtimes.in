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

export interface BulkPartnerProductRowInput {
  id?: string;
  title?: string;
  category?: string;
  designTag?: string;
  imageUrl?: string;
  priceInr?: number | string;
  mrpInr?: number | string;
  platform?: string;
  affiliateUrl?: string;
  featured?: boolean | string;
  active?: boolean | string;
}

export interface BulkImportPartnerProductsResult {
  ok: boolean;
  error?: string;
  created?: number;
  updated?: number;
  skipped?: number;
  errors?: string[];
}

function slugifyTitle(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
}

function parseBool(v: unknown, defaultVal: boolean): boolean {
  if (typeof v === 'boolean') return v;
  const s = String(v ?? '').trim().toLowerCase();
  if (s === 'true' || s === '1' || s === 'yes') return true;
  if (s === 'false' || s === '0' || s === 'no') return false;
  return defaultVal;
}

export async function bulkImportPartnerProductsAction(
  rows: BulkPartnerProductRowInput[],
  options: { upsert?: boolean } = {}
): Promise<BulkImportPartnerProductsResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  if (!Array.isArray(rows) || rows.length === 0) {
    return { ok: false, error: 'No rows provided.' };
  }
  if (rows.length > 100) {
    return { ok: false, error: 'Maximum 100 rows allowed per CSV upload.' };
  }

  const upsert = Boolean(options.upsert);
  const nowIso = new Date().toISOString();
  const errors: string[] = [];
  let created = 0;
  let updated = 0;
  let skipped = 0;

  interface ValidatedRow {
    id: string;
    title: string;
    category: MerchCategory;
    designTag: string;
    imageUrl: string;
    priceInr: number;
    mrpInr: number;
    platform: MerchPlatform;
    affiliateUrl: string;
    featured: boolean;
    active: boolean;
  }

  const validRows: ValidatedRow[] = [];

  rows.forEach((raw, idx) => {
    const rowNum = idx + 1;
    const title = String(raw.title || '').trim().slice(0, 120);
    if (title.length < 3) {
      errors.push(`Row ${rowNum}: title must be at least 3 characters.`);
      return;
    }

    const rawId = String(raw.id || '').trim() || slugifyTitle(title);
    const id = slugifyTitle(rawId);
    if (!/^[a-z0-9-]{3,60}$/.test(id)) {
      errors.push(`Row ${rowNum}: invalid id/slug "${rawId}".`);
      return;
    }

    const category = String(raw.category || '').trim().toLowerCase() as MerchCategory;
    if (!VALID_CATEGORIES.has(category)) {
      errors.push(`Row ${rowNum}: invalid category "${raw.category}".`);
      return;
    }

    const platformRaw = String(raw.platform || '').trim();
    const platform = (
      VALID_PLATFORMS.has(platformRaw as MerchPlatform) ? platformRaw : ''
    ) as MerchPlatform;
    if (!platform) {
      errors.push(`Row ${rowNum}: invalid platform "${raw.platform}".`);
      return;
    }

    const imageUrl = String(raw.imageUrl || 'https://jnvtimes.in/assets/og-image.svg').trim();
    if (!imageUrl.startsWith('https://')) {
      errors.push(`Row ${rowNum}: imageUrl must start with https://`);
      return;
    }

    const affiliateUrl = String(raw.affiliateUrl || '').trim();
    if (!isAllowedMerchAffiliateUrl(affiliateUrl)) {
      errors.push(`Row ${rowNum}: affiliateUrl is not an allowlisted https:// store domain.`);
      return;
    }

    const priceInr = Number(raw.priceInr);
    const mrpRaw = Number(raw.mrpInr);
    if (!Number.isFinite(priceInr) || priceInr <= 0) {
      errors.push(`Row ${rowNum}: priceInr must be > 0.`);
      return;
    }
    const mrpInr = Number.isFinite(mrpRaw) && mrpRaw > 0 ? mrpRaw : priceInr;
    if (mrpInr < priceInr) {
      errors.push(`Row ${rowNum}: mrpInr (${mrpInr}) cannot be less than priceInr (${priceInr}).`);
      return;
    }

    validRows.push({
      id,
      title,
      category,
      designTag: String(raw.designTag || 'JNV Proud').trim().slice(0, 40) || 'JNV Proud',
      imageUrl,
      priceInr: Number(priceInr.toFixed(2)),
      mrpInr: Number(mrpInr.toFixed(2)),
      platform,
      affiliateUrl,
      featured: parseBool(raw.featured, false),
      active: parseBool(raw.active, true)
    });
  });

  // Process in chunks of 20 to stay well within Spark / serverless limits
  for (let i = 0; i < validRows.length; i += 20) {
    const chunk = validRows.slice(i, i + 20);
    const snaps = await Promise.all(
      chunk.map((r) => auth.db.collection('partnerProducts').doc(r.id).get())
    );

    await Promise.all(
      chunk.map(async (r, idx) => {
        const snap = snaps[idx];
        if (snap.exists && !upsert) {
          skipped += 1;
          return;
        }
        const existingClicks = snap.exists ? Number(snap.data?.()?.clickCount || 0) : 0;
        await auth.db
          .collection('partnerProducts')
          .doc(r.id)
          .set(
            {
              id: r.id,
              slug: r.id,
              title: r.title,
              category: r.category,
              designTag: r.designTag,
              imageUrl: r.imageUrl,
              priceInr: r.priceInr,
              mrpInr: r.mrpInr,
              platform: r.platform,
              affiliateUrl: r.affiliateUrl,
              featured: r.featured,
              active: r.active,
              clickCount: existingClicks,
              updatedAt: nowIso,
              updatedBy: auth.uid
            },
            { merge: true }
          );
        if (snap.exists) updated += 1;
        else created += 1;
      })
    );
  }

  revalidatePath('/admin/store');
  revalidatePath('/store');
  return { ok: true, created, updated, skipped, errors };
}
