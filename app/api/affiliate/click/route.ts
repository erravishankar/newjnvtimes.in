import { NextResponse } from 'next/server';
import { getAdminDb, getAdminFieldValue } from '../../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

const VALID_REF_RE = /^[A-Z0-9_-]{3,24}$/;

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { refCode?: unknown };
    const refCode =
      typeof body.refCode === 'string'
        ? body.refCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '')
        : '';

    if (!VALID_REF_RE.test(refCode)) {
      return NextResponse.json({ ok: false }, { status: 200 });
    }

    const db = await getAdminDb();
    const fieldValue = await getAdminFieldValue();
    if (!db || !fieldValue) {
      return NextResponse.json({ ok: false }, { status: 200 });
    }

    // Resolve either direct affiliates/{refCode} or affiliateCodes/{refCode} -> affiliates/{affiliateId}
    let affRef = db.collection('affiliates').doc(refCode);
    let affSnap = await affRef.get();

    if (!affSnap.exists) {
      const codeSnap = await db.collection('affiliateCodes').doc(refCode).get();
      if (codeSnap.exists) {
        const affId = String(codeSnap.data()?.affiliateId || '').trim();
        if (affId) {
          affRef = db.collection('affiliates').doc(affId);
          affSnap = await affRef.get();
        }
      }
    }

    if (!affSnap.exists) {
      return NextResponse.json({ ok: false }, { status: 200 });
    }

    const data = affSnap.data?.() || {};
    const status = String(data.status || '').toLowerCase();
    const isActive = data.active === true && (status === 'approved' || status === 'active');

    if (!isActive) {
      return NextResponse.json({ ok: false }, { status: 200 });
    }

    await affRef.set(
      {
        clickCount: fieldValue.increment(1),
        lastClickAt: new Date().toISOString()
      },
      { merge: true }
    );

    return NextResponse.json(
      { ok: true, refCode },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
