/* ==========================================================================
   Firebase Admin Singleton Helper (/lib/firebase-admin.ts)
   - Reads strictly from FIREBASE_SERVICE_ACCOUNT_JSON env var (never committed).
   - Uses dynamic import so zero-dependency Vercel/Spark builds stay lean.
   ========================================================================== */

interface AdminAuthLike {
  verifyIdToken: (token: string) => Promise<{ uid: string; admin?: boolean }>;
  verifySessionCookie: (cookie: string, checkRevoked?: boolean) => Promise<{ uid: string; admin?: boolean }>;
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

interface AdminModuleLike {
  apps: unknown[];
  initializeApp: (opts?: unknown) => unknown;
  credential: { cert: (json: unknown) => unknown };
  auth: (app?: unknown) => AdminAuthLike;
  firestore: ((app?: unknown) => AdminFirestoreLike) & {
    FieldValue?: AdminFieldValueLike;
  };
}

let cachedApp: unknown | null = null;
let cachedAdmin: AdminModuleLike | null = null;

function parseServiceAccount(rawCred: string): Record<string, unknown> | null {
  const trimmed = rawCred.trim();
  if (!trimmed) return null;

  // Support base64-encoded JSON or raw JSON (with or without literal newlines in private_key)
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
      return JSON.parse(cand) as Record<string, unknown>;
    } catch {
      try {
        return JSON.parse(cand.replace(/\r?\n/g, '\\n')) as Record<string, unknown>;
      } catch {
        // continue
      }
    }
  }
  return null;
}

export async function getAdminApp(): Promise<unknown | null> {
  const rawCred = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!rawCred) return null;
  if (cachedApp) return cachedApp;

  try {
    const mod = await import('firebase-admin');
    const admin = (mod.default || mod) as unknown as AdminModuleLike;
    cachedAdmin = admin;

    if (admin.apps && admin.apps.length > 0) {
      cachedApp = admin.apps[0];
      return cachedApp;
    }

    const parsed = parseServiceAccount(rawCred);
    if (!parsed) {
      console.error('[firebase-admin] Invalid FIREBASE_SERVICE_ACCOUNT_JSON format');
      return null;
    }

    cachedApp = admin.initializeApp({
      credential: admin.credential.cert(parsed)
    });
    return cachedApp;
  } catch (err) {
    console.error('[firebase-admin] Initialization error:', err);
    return null;
  }
}

export async function getAdminAuth(): Promise<AdminAuthLike | null> {
  const app = await getAdminApp();
  if (!app || !cachedAdmin) return null;
  return cachedAdmin.auth(app);
}

export async function getAdminDb(): Promise<AdminFirestoreLike | null> {
  const app = await getAdminApp();
  if (!app || !cachedAdmin) return null;
  return cachedAdmin.firestore(app);
}

export async function getAdminFieldValue(): Promise<AdminFieldValueLike | null> {
  const app = await getAdminApp();
  if (!app || !cachedAdmin?.firestore?.FieldValue) return null;
  return cachedAdmin.firestore.FieldValue;
}
