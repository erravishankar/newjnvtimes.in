/* ==========================================================================
   Payout Reference Masking & Hashing Helpers (/lib/payout-mask.ts)
   - Never store raw UPI IDs or bank account numbers in client/UI/audit docs.
   - `hashPayoutRef` uses server-only `PAYOUT_HASH_SALT` env var.
   ========================================================================== */

import crypto from 'node:crypto';

export const REQUESTED_CODE_RE = /^[A-Z0-9_-]{3,16}$/;
export const UPI_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;
export const BANK_ACCOUNT_REGEX = /^\d{9,18}$/;
export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
export const PHONE_REGEX = /^[6-9]\d{9}$/;

export function maskPan(rawPan: string): string {
  const cleaned = rawPan.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!PAN_REGEX.test(cleaned)) return '*****';
  return `${cleaned.slice(0, 2)}***${cleaned.slice(5, 9)}*`;
}

export function maskPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '').slice(-10);
  if (digits.length < 4) return 'XXXXXX';
  return `XXXXXX${digits.slice(-4)}`;
}

export function maskUpiId(rawUpi: string): string {
  const cleaned = rawUpi.trim().toLowerCase();
  const [local, handle] = cleaned.split('@');
  if (!local || !handle) return '****';
  if (local.length <= 2) return `${local[0] || '*'}**@${handle}`;
  return `${local.slice(0, 2)}**@${handle}`;
}

export function maskAccountNumber(rawAccount: string): string {
  const digits = rawAccount.replace(/\D/g, '');
  if (digits.length < 4) return 'XXXX';
  return `XXXX${digits.slice(-4)}`;
}

export function hashPayoutRef(rawRef: string): string {
  const salt = process.env.PAYOUT_HASH_SALT || 'jnvtimes-payout-salt-v1';
  const normalized = rawRef.trim().toLowerCase();
  return crypto
    .createHash('sha256')
    .update(`${salt}:${normalized}`)
    .digest('hex');
}
