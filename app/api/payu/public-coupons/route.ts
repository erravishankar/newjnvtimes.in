import { NextResponse } from 'next/server';
import { getAdminDb } from '../../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = await getAdminDb();
  if (!db) {
    return NextResponse.json(
      { ok: true, coupons: [] },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const snap = await db
    .collection('coupons')
    .where('active', '==', true)
    .limit(30)
    .get()
    .catch(() => ({ docs: [] }));

  const nowMs = Date.now();
  const coupons = snap.docs
    .map((doc) => {
      const d = doc.data() || {};
      return {
        code: doc.id,
        isPublic: d.isPublic === true,
        type: d.type === 'flat' ? ('flat' as const) : ('percent' as const),
        value: Number(d.value || 0),
        maxDiscount: d.maxDiscount !== undefined && d.maxDiscount !== null ? Number(d.maxDiscount) : null,
        minOrderAmount:
          d.minOrderAmount !== undefined && d.minOrderAmount !== null ? Number(d.minOrderAmount) : null,
        maxUses: d.maxUses !== undefined && d.maxUses !== null ? Number(d.maxUses) : null,
        usedCount: Number(d.usedCount || 0),
        expiresAt: typeof d.expiresAt === 'string' ? d.expiresAt : null
      };
    })
    .filter((c) => {
      if (!c.isPublic || c.value <= 0) return false;
      if (c.expiresAt) {
        const expMs = Date.parse(c.expiresAt);
        if (Number.isFinite(expMs) && expMs < nowMs) return false;
      }
      if (c.maxUses !== null && c.usedCount >= c.maxUses) return false;
      return true;
    })
    .slice(0, 5)
    .map(({ code, type, value, maxDiscount, minOrderAmount }) => ({
      code,
      type,
      value,
      maxDiscount,
      minOrderAmount
    }));

  return NextResponse.json(
    { ok: true, coupons },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
