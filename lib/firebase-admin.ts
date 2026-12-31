/* ==========================================================================
   Firebase Admin Singleton Helper (/lib/firebase-admin.ts)
   - Reads strictly from FIREBASE_SERVICE_ACCOUNT_JSON env var (never committed).
   - Uses dynamic import so zero-dependency Vercel/Spark builds stay lean.
   ========================================================================== */

interface AdminAuthLike {
  verifyIdToken: (token: string) => Promise<{ uid: string; admin?: boolean }>;
  verifySessionCookie: (cookie: string, checkRevoked?: boolean) => Promise<{ uid: string; admin?: boolean }>;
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

export async function getAdminApp(): Promise<unknown | null> {
  const rawCred = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!rawCred) return null;
  if (cachedApp) return cachedApp;

  const modName = 'firebase-admin';
  const admin = (await import(/* webpackIgnore: true */ modName)).default as AdminModuleLike;
  cachedAdmin = admin;

  if (admin.apps.length > 0) {
    cachedApp = admin.apps[0];
    return cachedApp;
  }

  cachedApp = admin.initializeApp({
    credential: admin.credential.cert(JSON.parse(rawCred))
  });
  return cachedApp;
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
