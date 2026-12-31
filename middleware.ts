import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';

const REF_COOKIE = 'jnv_ref';
const REF_CLICK_COOKIE = 'jnv_ref_clk';
const DEVICE_COOKIE = 'jnv_did';
const REF_MAX_AGE = 60 * 60 * 24 * 30; // 30-day last-click attribution
const REF_CLICK_DEDUP_AGE = 60 * 60 * 6; // 6-hour click deduplication per visitor
const DEVICE_MAX_AGE = 60 * 60 * 24 * 365; // 365-day opaque device ID
const VALID_REF_RE = /^[A-Z0-9_-]{3,24}$/;

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  const reqHeaders = new Headers(request.headers);
  reqHeaders.set('x-pathname', request.nextUrl.pathname);

  const rawRef = request.nextUrl.searchParams.get('ref');
  if (!rawRef) return NextResponse.next({ request: { headers: reqHeaders } });

  const normalized = rawRef.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!VALID_REF_RE.test(normalized)) {
    return NextResponse.next({ request: { headers: reqHeaders } });
  }

  const response = NextResponse.next({ request: { headers: reqHeaders } });
  const isHttps = request.nextUrl.protocol === 'https:' || process.env.NODE_ENV === 'production';

  response.cookies.set(REF_COOKIE, normalized, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: REF_MAX_AGE
  });

  // Ensure opaque 365-day device cookie for privacy-safe fraud checks
  let deviceId = request.cookies.get(DEVICE_COOKIE)?.value || '';
  if (!deviceId) {
    deviceId = crypto.randomUUID();
    response.cookies.set(DEVICE_COOKIE, deviceId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: DEVICE_MAX_AGE
    });
  }

  // Deduplicated click tracking via /api/affiliate/click
  const prevClick = request.cookies.get(REF_CLICK_COOKIE)?.value || '';
  if (prevClick !== normalized) {
    response.cookies.set(REF_CLICK_COOKIE, normalized, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: REF_CLICK_DEDUP_AGE
    });
    try {
      const clickUrl = new URL('/api/affiliate/click', request.url);
      event.waitUntil(
        fetch(clickUrl, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'user-agent': request.headers.get('user-agent') || '',
            'x-forwarded-for': request.headers.get('x-forwarded-for') || ''
          },
          body: JSON.stringify({ refCode: normalized, deviceId })
        }).catch(() => undefined)
      );
    } catch {
      // Non-blocking
    }
  }

  // Privacy-safe hashed click signature (never stores raw IP or PII)
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const salt = process.env.AFFILIATE_CLICK_SALT || 'jnvtimes-ref-v1';
    const ipHash = (await sha256Hex(`${salt}:${ip}`)).slice(0, 24);
    response.headers.set('x-jnv-ref-hash', ipHash);
  } catch {
    // Non-blocking: never fail navigation on click hashing
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|sw.js|firebase-messaging-sw.js|api/).*)']
};
