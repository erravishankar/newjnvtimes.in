import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { hashVisitorSignal } from '../../../../lib/attributionGuard';
import { getAdminDb, getAdminFieldValue } from '../../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

const VALID_REF_RE = /^[A-Z0-9_-]{3,24}$/;
const MAX_CLICKS_PER_IP_HOUR = 25;
const GUARD_TTL_MS = 24 * 60 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      refCode?: unknown;
      deviceId?: unknown;
    };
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

    const jar = await cookies();
    const deviceId =
      typeof body.deviceId === 'string' && body.deviceId.trim()
        ? body.deviceId.trim()
        : jar.get('jnv_did')?.value || '';
    const { ipHash, deviceHash } = hashVisitorSignal(req.headers, deviceId);

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const hourBucket = nowIso.slice(0, 13).replace(/[^0-9]/g, ''); // YYYYMMDDHH

    const guardId = `${refCode}_${deviceHash}`;
    const ipLimitId = `${ipHash}_${hourBucket}`;
    const guardRef = db.collection('affiliateClickGuards').doc(guardId);
    const ipLimitRef = db.collection('affiliateIpLimits').doc(ipLimitId);

    const [guardSnap, ipSnap] = await Promise.all([guardRef.get(), ipLimitRef.get()]);

    if (guardSnap.exists) {
      const expiresAtMs = Number(guardSnap.data?.()?.expiresAtMs || 0);
      if (expiresAtMs > nowMs) {
        return NextResponse.json({ ok: false, reason: 'deduplicated' }, { status: 200 });
      }
    }

    if (ipSnap.exists) {
      const ipCount = Number(ipSnap.data?.()?.count || 0);
      if (ipCount >= MAX_CLICKS_PER_IP_HOUR) {
        return NextResponse.json({ ok: false, reason: 'rate_limited' }, { status: 200 });
      }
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

    await Promise.all([
      guardRef.set({
        refCode,
        deviceHash,
        expiresAtMs: nowMs + GUARD_TTL_MS,
        updatedAt: nowIso
      }),
      ipLimitRef.set(
        {
          ipHash,
          hourBucket,
          count: fieldValue.increment(1),
          updatedAt: nowIso
        },
        { merge: true }
      ),
      affRef.set(
        {
          clickCount: fieldValue.increment(1),
          lastClickAt: nowIso
        },
        { merge: true }
      )
    ]);

    return NextResponse.json(
      { ok: true, refCode },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
