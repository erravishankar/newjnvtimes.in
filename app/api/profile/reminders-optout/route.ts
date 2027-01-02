import { NextResponse } from 'next/server';
import { getAdminDb } from '../../../../lib/firebase-admin';
import { verifyReminderOptOutToken } from '../../../../lib/weeklyProfileReminder';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const uid = (url.searchParams.get('uid') || '').trim();
  const sig = (url.searchParams.get('sig') || '').trim();

  if (!uid || !sig || !verifyReminderOptOutToken(uid, sig)) {
    return new NextResponse(
      '<html><body style="font-family:sans-serif;padding:40px;background:#0b1220;color:#f8fafc;"><h2>Invalid or expired unsubscribe link</h2><p><a href="https://jnvtimes.in" style="color:#38bdf8;">Return to JNVTimes</a></p></body></html>',
      { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  const db = await getAdminDb();
  if (db) {
    await db
      .collection('users')
      .doc(uid)
      .set(
        {
          emailRemindersOptIn: false,
          emailRemindersOptedOutAt: new Date().toISOString()
        },
        { merge: true }
      )
      .catch(() => null);
  }

  return new NextResponse(
    '<html><body style="font-family:sans-serif;padding:40px;background:#0b1220;color:#f8fafc;"><h2>Weekly reminders paused ✅</h2><p>You will no longer receive weekly profile completion reminders from JNVTimes. You can still update your profile anytime on <a href="https://jnvtimes.in/student" style="color:#38bdf8;">jnvtimes.in</a>.</p></body></html>',
    { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}
