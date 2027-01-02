import { NextResponse } from 'next/server';
import { getAdminDb } from '../../../../lib/firebase-admin';
import { evaluateUserProfileCompleteness } from '../../../../lib/profileCompleteness';
import {
  buildWeeklyProfileReminderEmail,
  sendResendEmail
} from '../../../../lib/weeklyProfileReminder';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const SIX_AND_HALF_DAYS_MS = 6.5 * 24 * 60 * 60 * 1000;

export async function GET(req: Request) {
  const cronSecret = process.env.CRON_SECRET || '';
  const authHeader = req.headers.get('authorization') || '';
  const isVercelCron = req.headers.get('x-vercel-cron') === '1';

  if (cronSecret) {
    if (authHeader !== `Bearer ${cronSecret}` && !isVercelCron) {
      return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
    }
  } else if (!isVercelCron && process.env.NODE_ENV === 'production') {
    return NextResponse.json({ ok: false, error: 'cron_secret_required' }, { status: 401 });
  }

  const db = await getAdminDb();
  if (!db) {
    return NextResponse.json({ ok: false, error: 'db_unavailable' }, { status: 503 });
  }

  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({
      ok: true,
      skipped: true,
      reason: 'RESEND_API_KEY not configured in environment variables.'
    });
  }

  const snap = await db
    .collection('users')
    .where('emailRemindersOptIn', '==', true)
    .limit(100)
    .get();

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  let scanned = 0;
  let sent = 0;
  let skippedComplete = 0;
  let skippedCooldown = 0;
  let failed = 0;

  for (const doc of snap.docs) {
    scanned += 1;
    const u = doc.data() || {};
    const email = typeof u.email === 'string' ? u.email.trim() : '';
    if (!email || !email.includes('@')) continue;

    const lastSentMs = u.lastProfileReminderAt ? Date.parse(String(u.lastProfileReminderAt)) : 0;
    if (Number.isFinite(lastSentMs) && lastSentMs > 0 && nowMs - lastSentMs < SIX_AND_HALF_DAYS_MS) {
      skippedCooldown += 1;
      continue;
    }

    const profile = await evaluateUserProfileCompleteness(db, doc.id, {
      name: typeof u.displayName === 'string' ? u.displayName : undefined,
      email
    });

    if (profile.isComplete || profile.missingItems.length === 0) {
      skippedComplete += 1;
      continue;
    }

    const mail = buildWeeklyProfileReminderEmail(profile);
    const delivery = await sendResendEmail({
      to: email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text
    });

    if (delivery.ok) {
      sent += 1;
      await db
        .collection('users')
        .doc(doc.id)
        .set({ lastProfileReminderAt: nowIso }, { merge: true })
        .catch(() => null);
    } else {
      failed += 1;
    }
  }

  return NextResponse.json({
    ok: true,
    scanned,
    sent,
    skippedComplete,
    skippedCooldown,
    failed
  });
}
