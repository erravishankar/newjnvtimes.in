/* Server-side Firestore REST helpers for Next.js App Router SEO (ISR-friendly) */

export interface SchoolRecord {
  slug: string;
  name: string;
  state: string;
  district: string;
  region: string;
  establishedYear: number;
  website: string;
  summary: string;
  imageUrl?: string;
}

export interface NoticeRecord {
  slug: string;
  title: string;
  category: string;
  priority: string;
  summary: string;
  content: string;
  pdfUrl?: string;
  publishedAt: string;
  isPinned?: boolean;
}

const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '';
const API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '';
const BASE = PROJECT_ID
  ? `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`
  : '';

function decodeValue(fv: Record<string, unknown> | undefined): unknown {
  if (!fv) return null;
  if ('stringValue' in fv) return fv.stringValue;
  if ('integerValue' in fv) return Number(fv.integerValue);
  if ('doubleValue' in fv) return Number(fv.doubleValue);
  if ('booleanValue' in fv) return fv.booleanValue;
  if ('timestampValue' in fv) return fv.timestampValue;
  return null;
}

function decodeDoc<T>(doc: { fields?: Record<string, Record<string, unknown>> }): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(doc.fields || {})) out[k] = decodeValue(v);
  return out as T;
}

export async function fetchAllSchools(): Promise<SchoolRecord[]> {
  if (!BASE) return [];
  try {
    const res = await fetch(`${BASE}/schools?pageSize=200${API_KEY ? `&key=${API_KEY}` : ''}`, {
      next: { revalidate: 300 }
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.documents || []).map((d: { fields?: Record<string, Record<string, unknown>> }) =>
      decodeDoc<SchoolRecord>(d)
    );
  } catch {
    return [];
  }
}

export async function fetchSchoolBySlug(slug: string): Promise<SchoolRecord | null> {
  if (!BASE) return null;
  try {
    const res = await fetch(
      `${BASE}/schools/${encodeURIComponent(slug)}${API_KEY ? `?key=${API_KEY}` : ''}`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return null;
    return decodeDoc<SchoolRecord>(await res.json());
  } catch {
    return null;
  }
}

export async function fetchAllNotices(): Promise<NoticeRecord[]> {
  if (!BASE) return [];
  try {
    const res = await fetch(`${BASE}/notices?pageSize=200${API_KEY ? `&key=${API_KEY}` : ''}`, {
      next: { revalidate: 300 }
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.documents || []).map((d: { fields?: Record<string, Record<string, unknown>> }) =>
      decodeDoc<NoticeRecord>(d)
    );
  } catch {
    return [];
  }
}

export async function fetchNoticeBySlug(slug: string): Promise<NoticeRecord | null> {
  if (!BASE) return null;
  try {
    const res = await fetch(
      `${BASE}/notices/${encodeURIComponent(slug)}${API_KEY ? `?key=${API_KEY}` : ''}`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return null;
    return decodeDoc<NoticeRecord>(await res.json());
  } catch {
    return null;
  }
}
