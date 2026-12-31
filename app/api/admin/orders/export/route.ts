import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb } from '../../../../../lib/firebase-admin';
import { buildOrdersCsv, type OrderExportRow } from '../../../../../lib/orders-csv';

export const dynamic = 'force-dynamic';

const VALID_STATUSES = [
  'all',
  'paid',
  'pending',
  'failed',
  'refunded',
  'partially_refunded'
] as const;

type StatusFilter = (typeof VALID_STATUSES)[number];

const DEFAULT_EXPORT_ROWS = 500;
const MAX_EXPORT_ROWS = 1000;

function parseExportLimit(raw: string | null): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return DEFAULT_EXPORT_ROWS;
  return Math.min(MAX_EXPORT_ROWS, Math.max(1, Math.floor(n)));
}

function parseIsoMs(raw: string | null): number | null {
  if (!raw || !raw.trim()) return null;
  const trimmed = raw.trim();
  const ms = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? Date.parse(`${trimmed}T00:00:00.000Z`)
    : Date.parse(trimmed);
  return Number.isFinite(ms) ? ms : null;
}

export async function GET(req: NextRequest) {
  const sessionCookie = req.cookies.get('__session')?.value || '';
  if (!sessionCookie) {
    return NextResponse.json(
      { ok: false, error: 'unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return NextResponse.json(
      { ok: false, error: 'admin_sdk_unconfigured' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  let decoded: { uid: string; admin?: boolean };
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    return NextResponse.json(
      { ok: false, error: 'unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (decoded.admin !== true) {
    return NextResponse.json(
      { ok: false, error: 'forbidden' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const url = req.nextUrl;
  const rawStatus = (url.searchParams.get('status') || 'all').trim().toLowerCase();
  const activeStatus: StatusFilter = (VALID_STATUSES as readonly string[]).includes(rawStatus)
    ? (rawStatus as StatusFilter)
    : 'all';
  const queryText = (url.searchParams.get('q') || '').trim().slice(0, 80);
  const needle = queryText.toLowerCase();
  const fromMs = parseIsoMs(url.searchParams.get('from'));
  const rawTo = url.searchParams.get('to');
  const toMs = rawTo && /^\d{4}-\d{2}-\d{2}$/.test(rawTo.trim())
    ? Date.parse(`${rawTo.trim()}T23:59:59.999Z`)
    : parseIsoMs(rawTo);

  const exportLimit = parseExportLimit(url.searchParams.get('limit'));

  const snap =
    activeStatus === 'all'
      ? await db.collection('orders').orderBy('createdAt', 'desc').limit(exportLimit).get()
      : await db
          .collection('orders')
          .where('status', '==', activeStatus)
          .orderBy('createdAt', 'desc')
          .limit(exportLimit)
          .get();

  let rows: OrderExportRow[] = snap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      txnid: doc.id,
      payuMihpayid: String(d.payuMihpayid || ''),
      itemId: String(d.itemId || ''),
      itemTitle: String(d.itemTitle || d.itemId || ''),
      originalAmount: Number(d.originalAmount ?? d.amount ?? 0),
      couponCode: String(d.couponCode || ''),
      discountAmount: Number(d.discountAmount || 0),
      amount: Number(d.amount || 0),
      refundedAmount: Number(d.refundedAmount || 0),
      paymentMode: String(d.paymentMode || ''),
      refCode: String(d.refCode || ''),
      status: String(d.status || 'pending'),
      createdAt: String(d.createdAt || ''),
      updatedAt: String(d.updatedAt || '')
    };
  });

  if (needle) {
    rows = rows.filter((r) =>
      [r.txnid, r.payuMihpayid, r.itemId, r.itemTitle, r.refCode]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    );
  }

  if (fromMs !== null || toMs !== null) {
    rows = rows.filter((r) => {
      const ms = Date.parse(r.createdAt);
      if (!Number.isFinite(ms)) return false;
      if (fromMs !== null && ms < fromMs) return false;
      if (toMs !== null && ms > toMs) return false;
      return true;
    });
  }

  const csv = buildOrdersCsv(rows);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `jnvtimes-orders-${activeStatus}-${dateStamp}.csv`;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(csv));
      controller.close();
    }
  });

  return new NextResponse(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'private, no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}
