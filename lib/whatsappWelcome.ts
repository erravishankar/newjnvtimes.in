import type { AdminFirestoreLike } from './firebase-admin';
import { PHONE_REGEX, hashPayoutRef, maskPhone } from './payout-mask';

export interface WhatsAppWelcomeInput {
  db: AdminFirestoreLike;
  uid: string;
  phone10: string;
  displayName?: string;
  purpose?: string;
}

export type WhatsAppWelcomeResult =
  | { ok: true; status: 'sent' | 'already_sent' | 'queued_unconfigured'; provider?: string }
  | { ok: false; error: string };

export async function sendWhatsAppWelcomeIfEligible(
  input: WhatsAppWelcomeInput
): Promise<WhatsAppWelcomeResult> {
  const digits = String(input.phone10 || '').replace(/\D/g, '').slice(-10);
  if (!PHONE_REGEX.test(digits)) {
    return { ok: false, error: 'invalid_phone' };
  }

  const userRef = input.db.collection('users').doc(input.uid);
  const snap = await userRef.get().catch(() => null);
  const existing = (snap?.exists ? snap.data() : {}) as Record<string, unknown>;

  if (existing.whatsappWelcomeSentAt) {
    return { ok: true, status: 'already_sent' };
  }

  const nowIso = new Date().toISOString();
  const safeName = (
    input.displayName ||
    String(existing.displayName || existing.fullName || 'Navodayan')
  ).trim();
  const purpose = (input.purpose || String(existing.purpose || 'student')).trim();
  const e164 = `91${digits}`;

  const messageText = [
    `Namaste ${safeName}! 🙏`,
    `Welcome to *JNVTimes* (https://jnvtimes.in).`,
    `Your account is ready for *${purpose.toUpperCase()}* access — explore free exam roadmaps, courses, OMR mocks, and community hubs anytime.`,
    `Reply STOP anytime to pause WhatsApp updates.`
  ].join('\n');

  // Persist masked & hashed phone immediately (zero raw PII stored)
  await userRef.set(
    {
      uid: input.uid,
      phoneMasked: maskPhone(digits),
      phoneHash: hashPayoutRef(digits),
      whatsappOptIn: true,
      updatedAt: nowIso
    },
    { merge: true }
  );

  // 1. Meta WhatsApp Cloud API (if configured)
  const waToken = process.env.WHATSAPP_CLOUD_API_TOKEN || '';
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID || '';
  const waTemplate = (process.env.WHATSAPP_WELCOME_TEMPLATE_NAME || '').trim();

  if (waToken && waPhoneId) {
    try {
      const payload = waTemplate
        ? {
            messaging_product: 'whatsapp',
            to: e164,
            type: 'template',
            template: {
              name: waTemplate,
              language: { code: 'en' },
              components: [
                {
                  type: 'body',
                  parameters: [{ type: 'text', text: safeName.slice(0, 60) }]
                }
              ]
            }
          }
        : {
            messaging_product: 'whatsapp',
            to: e164,
            type: 'text',
            text: { preview_url: false, body: messageText }
          };

      const res = await fetch(`https://graph.facebook.com/v20.0/${waPhoneId}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${waToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        await userRef.set(
          {
            whatsappWelcomeSentAt: nowIso,
            whatsappWelcomeStatus: 'sent',
            whatsappProvider: 'meta_cloud_api'
          },
          { merge: true }
        );
        return { ok: true, status: 'sent', provider: 'meta_cloud_api' };
      }

      const errBody = await res.text().catch(() => 'meta_error');
      await userRef.set(
        {
          whatsappWelcomeStatus: 'failed',
          whatsappLastError: errBody.slice(0, 180)
        },
        { merge: true }
      );
      return { ok: false, error: 'whatsapp_api_error' };
    } catch {
      return { ok: false, error: 'whatsapp_network_error' };
    }
  }

  // 2. Generic Webhook Gateway (AiSensy / Interakt / WATI / Twilio / n8n)
  const webhookUrl = (process.env.WHATSAPP_WEBHOOK_URL || '').trim();
  if (webhookUrl && webhookUrl.startsWith('https://')) {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (process.env.WHATSAPP_WEBHOOK_SECRET) {
        headers.Authorization = `Bearer ${process.env.WHATSAPP_WEBHOOK_SECRET}`;
      }
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          event: 'user_signup_welcome',
          phone: e164,
          name: safeName,
          purpose,
          siteUrl: 'https://jnvtimes.in',
          message: messageText
        })
      });

      if (res.ok) {
        await userRef.set(
          {
            whatsappWelcomeSentAt: nowIso,
            whatsappWelcomeStatus: 'sent',
            whatsappProvider: 'webhook'
          },
          { merge: true }
        );
        return { ok: true, status: 'sent', provider: 'webhook' };
      }
    } catch {
      return { ok: false, error: 'whatsapp_webhook_error' };
    }
  }

  await userRef.set(
    {
      whatsappWelcomeStatus: 'queued_unconfigured'
    },
    { merge: true }
  );
  return { ok: true, status: 'queued_unconfigured' };
}
