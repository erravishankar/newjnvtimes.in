/* ==========================================================================
   Firebase Admin Singleton Helper (/lib/firebase-admin.ts)
   - Compatible with firebase-admin v14+ modular entrypoints
     (`firebase-admin/app`, `firebase-admin/auth`, `firebase-admin/firestore`).
   - Reads strictly from FIREBASE_SERVICE_ACCOUNT_JSON (or individual
     FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY).
   ========================================================================== */

import type { App } from 'firebase-admin/app';

interface AdminAuthLike {
  verifyIdToken: (token: string) => Promise<{ uid: string; admin?: boolean }>;
  verifySessionCookie: (
    cookie: string,
    checkRevoked?: boolean
  ) => Promise<{ uid: string; admin?: boolean }>;
  createSessionCookie?: (idToken: string, opts: { expiresIn: number }) => Promise<string>;
}

interface AdminDocSnapshot {
  exists: boolean;
  id: string;
  ref: unknown;
  data: () => Record<string, unknown> | undefined;
}

interface AdminQuerySnapshot {
  empty: boolean;
  docs: AdminDocSnapshot[];
}

export interface AdminTxLike {
  get: (refOrQuery: unknown) => Promise<AdminDocSnapshot & AdminQuerySnapshot>;
  set: (ref: unknown, data: unknown, opts?: unknown) => void;
  update: (ref: unknown, data: unknown) => void;
}

export interface AdminFirestoreLike {
  collection: (name: string) => {
    doc: (id: string) => {
      id: string;
      get: () => Promise<AdminDocSnapshot>;
      set: (data: unknown, opts?: unknown) => Promise<void>;
      delete?: () => Promise<void>;
    };
    where: (field: string, op: string, value: unknown) => {
      limit: (n: number) => { get: () => Promise<AdminQuerySnapshot> };
      where: (f2: string, op2: string, v2: unknown) => {
        limit: (n: number) => { get: () => Promise<AdminQuerySnapshot> };
      };
      orderBy: (field: string, direction?: 'asc' | 'desc') => {
        limit: (n: number) => { get: () => Promise<AdminQuerySnapshot> };
      };
    };
    orderBy: (field: string, direction?: 'asc' | 'desc') => {
      limit: (n: number) => { get: () => Promise<AdminQuerySnapshot> };
    };
  };
  runTransaction: <T>(fn: (tx: AdminTxLike) => Promise<T>) => Promise<T>;
}

interface AdminFieldValueLike {
  increment: (n: number) => unknown;
}

let cachedApp: App | null = null;

function parseServiceAccount(rawCred: string): {
  projectId?: string;
  clientEmail?: string;
  privateKey?: string;
  [k: string]: unknown;
} | null {
  const trimmed = rawCred.trim();
  if (!trimmed) return null;

  const candidates = [trimmed];
  if (!trimmed.startsWith('{')) {
    try {
      candidates.push(Buffer.from(trimmed, 'base64').toString('utf8'));
    } catch {
      // ignore base64 decode failure
    }
  }

  for (const cand of candidates) {
    try {
      const parsed = JSON.parse(cand) as Record<string, unknown>;
      if (typeof parsed.private_key === 'string') {
        parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
      }
      return parsed;
    } catch {
      try {
        const parsed = JSON.parse(cand.replace(/\r?\n/g, '\\n')) as Record<string, unknown>;
        if (typeof parsed.private_key === 'string') {
          parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
        }
        return parsed;
      } catch {
        // continue
      }
    }
  }
  return null;
}

export async function getAdminApp(): Promise<App | null> {
  if (cachedApp) return cachedApp;

  const rawCred = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const fallbackProjectId = process.env.FIREBASE_PROJECT_ID;
  const fallbackClientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const fallbackPrivateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!rawCred && (!fallbackProjectId || !fallbackClientEmail || !fallbackPrivateKey)) {
    return null;
  }

  try {
    const { cert, getApps, initializeApp } = await import('firebase-admin/app');

    const existingApps = getApps();
    if (existingApps.length > 0) {
      cachedApp = existingApps[0];
      return cachedApp;
    }

    if (rawCred) {
      const parsed = parseServiceAccount(rawCred);
      if (!parsed) {
        console.error('[firebase-admin] Invalid FIREBASE_SERVICE_ACCOUNT_JSON format');
        return null;
      }
      cachedApp = initializeApp({
        credential: cert(parsed)
      });
      return cachedApp;
    }

    cachedApp = initializeApp({
      credential: cert({
        projectId: fallbackProjectId!,
        clientEmail: fallbackClientEmail!,
        privateKey: fallbackPrivateKey!
      })
    });
    return cachedApp;
  } catch (err) {
    console.error('[firebase-admin] Initialization error:', err);
    return null;
  }
}

export async function getAdminAuth(): Promise<AdminAuthLike | null> {
  const app = await getAdminApp();
  if (!app) return null;
  const { getAuth } = await import('firebase-admin/auth');
  return getAuth(app) as unknown as AdminAuthLike;
}

export async function getAdminDb(): Promise<AdminFirestoreLike | null> {
  const app = await getAdminApp();
  if (!app) return null;
  const { getFirestore } = await import('firebase-admin/firestore');
  return getFirestore(app) as unknown as AdminFirestoreLike;
}

export async function getAdminFieldValue(): Promise<AdminFieldValueLike | null> {
  const app = await getAdminApp();
  if (!app) return null;
  const { FieldValue } = await import('firebase-admin/firestore');
  return FieldValue as unknown as AdminFieldValueLike;
}
