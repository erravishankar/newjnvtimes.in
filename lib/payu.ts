/* ==========================================================================
   PayU Payment Gateway SHA-512 Helper (/lib/payu.ts)
   - Strictly server-side secrets: PAYU_MERCHANT_KEY, PAYU_MERCHANT_SALT.
   - Never expose PAYU_MERCHANT_SALT via NEXT_PUBLIC_*.
   - Uses crypto.timingSafeEqual to prevent hash timing side-channels.
   ========================================================================== */

import crypto from 'node:crypto';

export const CANONICAL_SITE_URL = 'https://jnvtimes.in';
export const DEFAULT_PAYU_BASE_URL = 'https://secure.payu.in/_payment';

export interface PayUConfig {
  key: string;
  salt: string;
  baseUrl: string;
  siteUrl: string;
}

/**
 * Defensively normalize PAYU_BASE_URL even if accidentally pasted as a
 * Markdown link `[url](url)` or wrapped in quotes/whitespace in env vars.
 */
export function normalizePayUBaseUrl(raw?: string): string {
  const input = String(raw || '').trim().replace(/^['"]|['"]$/g, '');
  if (!input) return DEFAULT_PAYU_BASE_URL;

  // Handle accidental Markdown link format: [label](https://secure.payu.in/_payment)
  const mdMatch = input.match(/\((https:\/\/(?:secure|test)\.payu\.in\/_payment[^)\s]*)\)/i);
  if (mdMatch && mdMatch[1]) {
    return mdMatch[1].trim();
  }

  // Handle any plain URL embedded in string
  const urlMatch = input.match(/https:\/\/(?:secure|test)\.payu\.in\/_payment/i);
  if (urlMatch && urlMatch[0]) {
    return urlMatch[0].trim();
  }

  if (/^https:\/\/(?:secure|test)\.payu\.in\//i.test(input)) {
    return input;
  }

  return DEFAULT_PAYU_BASE_URL;
}

export function getPayUConfig(): PayUConfig | null {
  const key = (process.env.PAYU_MERCHANT_KEY || '').trim().replace(/^['"]|['"]$/g, '');
  const salt = (process.env.PAYU_MERCHANT_SALT || '').trim().replace(/^['"]|['"]$/g, '');
  if (!key || !salt) return null;
  const baseUrl = normalizePayUBaseUrl(process.env.PAYU_BASE_URL);
  const rawSite = (process.env.NEXT_PUBLIC_SITE_URL || CANONICAL_SITE_URL).trim();
  const siteUrl = rawSite.startsWith('https://jnvtimes.in')
    ? rawSite.replace(/\/+$/, '')
    : CANONICAL_SITE_URL;
  return {
    key,
    salt,
    baseUrl,
    siteUrl
  };
}

export interface PayURequestHashParams {
  key: string;
  txnid: string;
  amount: string;
  productinfo: string;
  firstname: string;
  email: string;
  udf1?: string;
  udf2?: string;
  udf3?: string;
  udf4?: string;
  udf5?: string;
}

/**
 * PayU Forward Hash Formula:
 * key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT
 */
export function createPayURequestHash(
  params: PayURequestHashParams,
  salt: string
): string {
  const seq = [
    params.key,
    params.txnid,
    params.amount,
    params.productinfo,
    params.firstname,
    params.email,
    params.udf1 || '',
    params.udf2 || '',
    params.udf3 || '',
    params.udf4 || '',
    params.udf5 || '',
    '',
    '',
    '',
    '',
    '',
    salt
  ].join('|');

  return crypto.createHash('sha512').update(seq, 'utf8').digest('hex').toLowerCase();
}

/**
 * PayU Reverse Hash Formula:
 * [additionalCharges|]SALT|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key
 */
export function computePayUResponseHash(
  payload: Record<string, string>,
  salt: string
): string {
  const baseParts = [
    salt,
    payload.status || '',
    '',
    '',
    '',
    '',
    '',
    payload.udf5 || '',
    payload.udf4 || '',
    payload.udf3 || '',
    payload.udf2 || '',
    payload.udf1 || '',
    payload.email || '',
    payload.firstname || '',
    payload.productinfo || '',
    payload.amount || '',
    payload.txnid || '',
    payload.key || ''
  ];
  if (payload.additionalCharges) {
    baseParts.unshift(payload.additionalCharges);
  }
  return crypto
    .createHash('sha512')
    .update(baseParts.join('|'), 'utf8')
    .digest('hex')
    .toLowerCase();
}

export function verifyPayUResponseHash(
  payload: Record<string, string>,
  saltOverride?: string
): boolean {
  const salt = (saltOverride ?? process.env.PAYU_MERCHANT_SALT ?? '').trim();
  const received = (payload.hash || '').trim().toLowerCase();
  if (!salt || !received || !/^[a-f0-9]{128}$/.test(received)) {
    return false;
  }
  const expected = computePayUResponseHash(payload, salt);
  const bufA = Buffer.from(received, 'utf8');
  const bufB = Buffer.from(expected, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function formatPayUAmount(amount: number): string {
  return Number(amount).toFixed(2);
}

/**
 * Strip characters that PayU hosted checkout mutates/truncates before hashing.
 */
export function sanitizePayUField(raw: string, maxLen = 80): string {
  const cleaned = String(raw || '')
    .normalize('NFKD')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/[^a-zA-Z0-9 ._-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
  return cleaned || 'JNVTimes Order';
}

export interface PayUVerifyResult {
  ok: boolean;
  found: boolean;
  status?: 'success' | 'failure' | 'pending';
  payload?: Record<string, string>;
  rawStatus?: string;
}

/**
 * Official PayU Server-to-Server `verify_payment` fallback.
 * Uses `sha512(key|verify_payment|txnid|salt)` against info.payu.in (live) or test.payu.in (sandbox).
 */
export async function verifyPayUTransaction(
  txnid: string,
  configOverride?: PayUConfig | null
): Promise<PayUVerifyResult> {
  const config = configOverride ?? getPayUConfig();
  const cleanTxn = (txnid || '').trim();
  if (!config || !cleanTxn) {
    return { ok: false, found: false };
  }

  const isSandbox = config.baseUrl.toLowerCase().includes('test.payu.in');
  const endpoint = isSandbox
    ? 'https://test.payu.in/merchant/postservice.php?form=2'
    : 'https://info.payu.in/merchant/postservice.php?form=2';

  const hash = crypto
    .createHash('sha512')
    .update(`${config.key}|verify_payment|${cleanTxn}|${config.salt}`, 'utf8')
    .digest('hex')
    .toLowerCase();

  const body = new URLSearchParams({
    key: config.key,
    command: 'verify_payment',
    var1: cleanTxn,
    hash
  });

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      cache: 'no-store'
    });
    if (!res.ok) return { ok: false, found: false };

    const json = (await res.json()) as {
      status?: number;
      transaction_details?: Record<string, Record<string, unknown>>;
    };
    const details = json?.transaction_details?.[cleanTxn];
    if (!details || typeof details !== 'object') {
      return { ok: true, found: false };
    }

    const rawStatus = String(details.status || '').trim().toLowerCase();
    const mappedStatus: 'success' | 'failure' | 'pending' =
      rawStatus === 'success'
        ? 'success'
        : rawStatus === 'failure' || rawStatus === 'failed' || rawStatus === 'bounced' || rawStatus === 'dropped'
          ? 'failure'
          : 'pending';

    return {
      ok: true,
      found: true,
      status: mappedStatus,
      rawStatus,
      payload: {
        txnid: cleanTxn,
        status: mappedStatus,
        mihpayid: String(details.mihpayid || ''),
        amount: String(details.amt || details.transaction_amount || ''),
        mode: String(details.mode || ''),
        udf1: String(details.udf1 || ''),
        udf2: String(details.udf2 || ''),
        udf3: String(details.udf3 || ''),
        udf4: String(details.udf4 || ''),
        udf5: String(details.udf5 || ''),
        bank_ref_num: String(details.bank_ref_num || ''),
        unmappedstatus: String(details.unmappedstatus || '')
      }
    };
  } catch {
    return { ok: false, found: false };
  }
}

export function generatePayUTxnId(prefix = 'JNV'): string {
  const rand = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}${Date.now().toString(36).toUpperCase()}${rand}`.slice(0, 30);
}

export async function parseBodyToRecord(req: Request): Promise<Record<string, string>> {
  const contentType = (req.headers.get('content-type') || '').toLowerCase();
  const out: Record<string, string> = {};

  if (contentType.includes('application/json')) {
    const json = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    for (const [k, v] of Object.entries(json || {})) {
      out[k] = v === null || v === undefined ? '' : String(v);
    }
    return out;
  }

  const rawText = await req.text();
  if (contentType.includes('application/x-www-form-urlencoded') || rawText.includes('=')) {
    const params = new URLSearchParams(rawText);
    params.forEach((value, key) => {
      out[key] = value;
    });
    return out;
  }

  try {
    const json = JSON.parse(rawText) as Record<string, unknown>;
    for (const [k, v] of Object.entries(json || {})) {
      out[k] = v === null || v === undefined ? '' : String(v);
    }
  } catch {
    // Empty/unparseable body returns {}
  }
  return out;
}
