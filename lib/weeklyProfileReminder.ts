import crypto from 'node:crypto';
import type { ProfileCompletenessResult, ProfilePurpose } from './profileCompleteness';

const PURPOSE_LABELS: Record<ProfilePurpose, { en: string; hi: string }> = {
  student: { en: 'Student Study Hub', hi: 'स्टूडेंट स्टडी हब' },
  affiliate: { en: 'Affiliate Partner', hi: 'एफिलिएट पार्टनर' },
  alumni: { en: 'JNV Alumni Network', hi: 'JNV एलुमनाई नेटवर्क' },
  teacher: { en: 'Teacher Resource Hub', hi: 'टीचर रिसोर्स हब' }
};

export function createReminderOptOutToken(uid: string): string {
  const secret =
    process.env.CRON_SECRET || process.env.PAYOUT_HASH_SALT || 'jnvtimes-reminder-secret-v1';
  return crypto.createHmac('sha256', secret).update(`optout:${uid}`).digest('hex').slice(0, 32);
}

export function verifyReminderOptOutToken(uid: string, token: string): boolean {
  const expected = createReminderOptOutToken(uid);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from((token || '').trim(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function buildWeeklyProfileReminderEmail(
  profile: ProfileCompletenessResult
): { subject: string; html: string; text: string } {
  const name = profile.displayName || 'Navodayan Friend';
  const purpose = PURPOSE_LABELS[profile.primaryPurpose];
  const primaryHref = profile.missingItems[0]?.href || '/student';
  const ctaUrl = `https://jnvtimes.in${primaryHref}`;
  const optOutUrl = `https://jnvtimes.in/api/profile/reminders-optout?uid=${encodeURIComponent(
    profile.uid
  )}&sig=${encodeURIComponent(createReminderOptOutToken(profile.uid))}`;

  const subject = `Namaste ${name} — Your JNVTimes ${purpose.en} profile is ${profile.completionPercent}% complete`;

  const itemsHtml = profile.missingItems
    .map(
      (item) =>
        `<li style="margin:6px 0;color:#cbd5e1;"><strong>${item.labelEn}</strong> <span style="color:#94a3b8;">(${item.labelHi})</span></li>`
    )
    .join('');

  const html = `
  <div style="font-family:Inter,system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#0b1220;color:#f8fafc;border-radius:16px;border:1px solid #1e293b;">
    <div style="font-size:12px;font-weight:700;color:#22d3ee;letter-spacing:0.06em;text-transform:uppercase;">JNVTimes · ${purpose.en}</div>
    <h1 style="font-size:20px;margin:8px 0 12px;color:#ffffff;">Namaste ${name} 🙏</h1>
    <p style="font-size:14px;line-height:1.6;color:#cbd5e1;">
      Your <strong>${purpose.en}</strong> profile on <strong>jnvtimes.in</strong> is currently <strong>${profile.completionPercent}% complete</strong>. Completing the remaining details takes less than 30 seconds and unlocks personalized roadmaps, mentorship, or verified payouts.
    </p>
    <p style="font-size:13px;line-height:1.5;color:#94a3b8;">
      नमस्ते! आपका ${purpose.hi} प्रोफाइल अभी ${profile.completionPercent}% पूरा है। नीचे दिए गए विवरण पूरा करके सभी सुविधाओं का लाभ उठाएं:
    </p>
    <ul style="padding-left:18px;margin:14px 0;">${itemsHtml}</ul>
    <div style="margin:22px 0;">
      <a href="${ctaUrl}" style="display:inline-block;background:#06b6d4;color:#082f49;font-weight:700;font-size:14px;padding:11px 20px;border-radius:10px;text-decoration:none;">
        Complete Profile Now →
      </a>
    </div>
    <hr style="border:none;border-top:1px solid #1e293b;margin:20px 0;" />
    <p style="font-size:11px;color:#64748b;line-height:1.5;">
      You are receiving this polite weekly reminder because your profile on <a href="https://jnvtimes.in" style="color:#38bdf8;">jnvtimes.in</a> has pending details.
      <a href="${optOutUrl}" style="color:#94a3b8;text-decoration:underline;">Pause weekly reminders</a>.
    </p>
  </div>`;

  const text = [
    `Namaste ${name},`,
    ``,
    `Your JNVTimes ${purpose.en} profile is currently ${profile.completionPercent}% complete.`,
    `Missing details:`,
    ...profile.missingItems.map((i) => `- ${i.labelEn} (${i.labelHi})`),
    ``,
    `Complete your profile here: ${ctaUrl}`,
    `Pause weekly reminders: ${optOutUrl}`
  ].join('\n');

  return { subject, html, text };
}

export async function sendResendEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY || '';
  if (!apiKey) {
    return { ok: false, skipped: true, error: 'RESEND_API_KEY not configured' };
  }
  const from = process.env.REMINDER_FROM_EMAIL || 'JNVTimes <noreply@jnvtimes.in>';

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject: params.subject,
      html: params.html,
      text: params.text
    })
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => 'unknown_error');
    return { ok: false, error: `HTTP ${res.status}: ${errText.slice(0, 200)}` };
  }
  return { ok: true };
}
