/* ==========================================================================
   Privacy-Safe Affiliate Attribution & Fraud Guard (/lib/attributionGuard.ts)
   - Reads AFFILIATE_HASH_SALT from server env (never exposed to client).
   - Never logs or persists raw IP addresses or raw User-Agent strings.
   ========================================================================== */

import crypto from 'node:crypto';

export interface VisitorSignal {
  ipHash: string;
  deviceHash: string;
}

export function hashVisitorSignal(
  headers: Headers,
  deviceCookie?: string | null
): VisitorSignal {
  const salt = (
    process.env.AFFILIATE_HASH_SALT ||
    process.env.AFFILIATE_CLICK_SALT ||
    'jnvtimes-attr-salt-v1'
  ).trim();

  const forwarded = headers.get('x-forwarded-for') || '';
  const ip =
    forwarded.split(',')[0]?.trim() ||
    (headers.get('x-real-ip') || '').trim() ||
    'unknown';
  const ua = (headers.get('user-agent') || 'unknown').trim().slice(0, 200);
  const did = (deviceCookie || '').trim() || ip;

  const ipHash = crypto
    .createHash('sha256')
    .update(`${salt}:ip:${ip}`, 'utf8')
    .digest('hex')
    .slice(0, 32);

  const deviceHash = crypto
    .createHash('sha256')
    .update(`${salt}:dev:${did}:${ua}`, 'utf8')
    .digest('hex')
    .slice(0, 32);

  return { ipHash, deviceHash };
}
