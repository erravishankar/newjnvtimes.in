import { NextResponse } from 'next/server';
import {
  appendAffiliateTrackingTag,
  isAllowedMerchAffiliateUrl
} from '../../../../data/navodayanMerch';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const platform = (searchParams.get('platform') || 'amazon').trim().toLowerCase();
  const q = (searchParams.get('q') || '').trim().slice(0, 120);

  if (!q) {
    return NextResponse.json({ ok: false, error: 'missing_query' }, { status: 400 });
  }

  const baseUrl =
    platform === 'flipkart'
      ? `https://www.flipkart.com/search?q=${encodeURIComponent(q)}`
      : `https://www.amazon.in/s?k=${encodeURIComponent(q)}`;

  const taggedUrl = appendAffiliateTrackingTag(baseUrl);
  if (!isAllowedMerchAffiliateUrl(taggedUrl)) {
    return NextResponse.json({ ok: false, error: 'invalid_target' }, { status: 400 });
  }

  return NextResponse.redirect(taggedUrl, 302);
}
