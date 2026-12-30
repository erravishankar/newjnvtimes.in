/* ==========================================================================
   Firebase v10+ Modular SDK Singleton Initializer (/lib/firebase.ts)
   - Reads keys from process.env via /lib/env.ts (never hardcodes secrets).
   - Safe for Next.js App Router HMR & SSR (checks getApps().length).
   - Spark-plan friendly: initializes Firestore & Auth without requiring Storage.
   ========================================================================== */

import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getValidatedEnv } from './env';

const env = getValidatedEnv();

export const firebaseConfig = {
  apiKey: env.apiKey,
  authDomain: env.authDomain,
  projectId: env.projectId,
  storageBucket: env.storageBucket,
  messagingSenderId: env.messagingSenderId,
  appId: env.appId
};

export const isFirebaseReady = env.hasValidFirebaseEnv;

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

if (isFirebaseReady) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
}

export { app, db, auth };
