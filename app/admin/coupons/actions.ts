'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

const COUPON_CODE_RE = /^[A-Z0-9]{3,24}$/;

export type CouponActionResult =
  | { ok: true; code: string; active?: boolean }
  | {
      ok: false;
      reason:
        | 'unauthorized'
        | 'forbidden'
        | 'admin_sdk_unconfigured'
        | 'invalid_code'
        | 'invalid_type'
        | 'invalid_value'
        | 'percent_out_of_range'
        | 'duplicate_code'
        | 'coupon_not_found'
        | 'invalid_expiry';
      httpStatus: 400 | 401 | 403 | 404 | 409 | 503;
    };

async function requireAdminSession(): Promise<
  | { ok: true; uid: string; db: NonNullable<Awaited<ReturnType<typeof getAdminDb>>> }
  | { ok: false; reason: 'unauthorized' | 'forbidden' | 'admin_sdk_unconfigured'; httpStatus: 401 | 403 | 503 }
> {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    return { ok: false, reason: 'unauthorized', httpStatus: 401 };
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return { ok: false, reason: 'admin_sdk_unconfigured', httpStatus: 503 };
  }

  let decoded: { uid: string; admin?: boolean };
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    return { ok: false, reason: 'unauthorized', httpStatus: 401 };
  }

  if (decoded.admin !== true) {
    return { ok: false, reason: 'forbidden', httpStatus: 403 };
  }

  return { ok: true, uid: decoded.uid, db };
}

function parseOptionalPositiveNumber(raw: FormDataEntryValue | null): number | null {
  const s = typeof raw === 'string' ? raw.trim() : '';
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Number(n.toFixed(2)) : null;
}

export async function createCouponAction(formData: FormData): Promise<CouponActionResult> {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth;

  const rawCode = String(formData.get('code') || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!COUPON_CODE_RE.test(rawCode)) {
    return { ok: false, reason: 'invalid_code', httpStatus: 400 };
  }

  const type = String(formData.get('type') || '').trim().toLowerCase();
  if (type !== 'percent' && type !== 'flat') {
    return { ok: false, reason: 'invalid_type', httpStatus: 400 };
  }

  const value = Number(formData.get('value'));
  if (!Number.isFinite(value) || value <= 0) {
    return { ok: false, reason: 'invalid_value', httpStatus: 400 };
  }
  if (type === 'percent' && value > 100) {
    return { ok: false, reason: 'percent_out_of_range', httpStatus: 400 };
  }

  const maxDiscount = type === 'percent' ? parseOptionalPositiveNumber(formData.get('maxDiscount')) : null;
  const minOrderAmount = parseOptionalPositiveNumber(formData.get('minOrderAmount'));
  const rawMaxUses = parseOptionalPositiveNumber(formData.get('maxUses'));
  const maxUses = rawMaxUses !== null && rawMaxUses > 0 ? Math.floor(rawMaxUses) : null;

  const rawExpiry = String(formData.get('expiresAt') || '').trim();
  let expiresAt: string | null = null;
  if (rawExpiry) {
    // Convert YYYY-MM-DD date input to end-of-day UTC ISO string
    const parsedMs = /^\d{4}-\d{2}-\d{2}$/.test(rawExpiry)
      ? Date.parse(`${rawExpiry}T23:59:59.999Z`)
      : Date.parse(rawExpiry);
    if (!Number.isFinite(parsedMs)) {
      return { ok: false, reason: 'invalid_expiry', httpStatus: 400 };
    }
    expiresAt = new Date(parsedMs).toISOString();
  }

  const rawItems = String(formData.get('applicableItemIds') || '').trim();
  const applicableItemIds = rawItems
    ? Array.from(
        new Set(
          rawItems
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        )
      )
    : [];

  const ref = auth.db.collection('coupons').doc(rawCode);
  const existing = await ref.get();
  if (existing.exists) {
    return { ok: false, reason: 'duplicate_code', httpStatus: 409 };
  }

  const nowIso = new Date().toISOString();
  await ref.set({
    code: rawCode,
    active: true,
    usedCount: 0,
    type,
    value: Number(value.toFixed(2)),
    maxDiscount,
    minOrderAmount,
    expiresAt,
    maxUses,
    applicableItemIds,
    createdAt: nowIso,
    createdBy: auth.uid
  });

  revalidatePath('/admin/coupons');
  return { ok: true, code: rawCode, active: true };
}

export async function toggleCouponActiveAction(
  code: string,
  nextActive: boolean
): Promise<CouponActionResult> {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth;

  const cleanCode = (code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!COUPON_CODE_RE.test(cleanCode)) {
    return { ok: false, reason: 'invalid_code', httpStatus: 400 };
  }

  const ref = auth.db.collection('coupons').doc(cleanCode);
  const existing = await ref.get();
  if (!existing.exists) {
    return { ok: false, reason: 'coupon_not_found', httpStatus: 404 };
  }

  const nowIso = new Date().toISOString();
  await ref.set(
    {
      active: Boolean(nextActive),
      updatedAt: nowIso,
      updatedBy: auth.uid
    },
    { merge: true }
  );

  revalidatePath('/admin/coupons');
  return { ok: true, code: cleanCode, active: Boolean(nextActive) };
}
