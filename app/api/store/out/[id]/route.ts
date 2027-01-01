import { NextResponse } from 'next/server';
import {
  appendAffiliateTrackingTag,
  isAllowedMerchAffiliateUrl,
  NAVODAYAN_MERCH_SEED
} from '../../../../../data/navodayanMerch';
import { getAdminDb, getAdminFieldValue } from '../../../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

type Params = Promise<{ id: string }>;

export async function GET(_req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const cleanId = decodeURIComponent(id || '').trim().slice(0, 120);
  if (!cleanId) {
    return NextResponse.json({ ok: false, error: 'missing_id' }, { status: 400 });
  }

  let affiliateUrl = '';
  let fromFirestore = false;

  const db = await getAdminDb();
  if (db) {
    try {
      const snap = await db.collection('partnerProducts').doc(cleanId).get();
      if (snap.exists) {
        const d = snap.data() || {};
        if (d.active !== false && typeof d.affiliateUrl === 'string') {
          affiliateUrl = d.affiliateUrl.trim();
          fromFirestore = true;
        }
      }
    } catch {
      // Fall back to static catalog
    }
  }

  if (!affiliateUrl) {
    const seed = NAVODAYAN_MERCH_SEED.find(
      (item) => (item.id === cleanId || item.slug === cleanId) && item.active
    );
    if (seed) affiliateUrl = seed.affiliateUrl;
  }

  if (!affiliateUrl || !isAllowedMerchAffiliateUrl(affiliateUrl)) {
    return NextResponse.json(
      { ok: false, error: 'invalid_or_disallowed_affiliate_url' },
      { status: 400 }
    );
  }

  // Non-blocking click count increment
  if (db && fromFirestore) {
    const fv = await getAdminFieldValue();
    if (fv) {
      db.collection('partnerProducts')
        .doc(cleanId)
        .set({ clickCount: fv.increment(1), lastClickAt: new Date().toISOString() }, { merge: true })
        .catch(() => undefined);
    }
  }

  const finalRedirectUrl = appendAffiliateTrackingTag(affiliateUrl);
  return NextResponse.redirect(finalRedirectUrl, 302);
}
