/* ==========================================================================
   Production Environment Validator (/lib/env.ts)
   - Never throws a white-screen crash if a key is temporarily missing.
   - Prints a clean, actionable warning in development mode.
   - Exposes `hasValidFirebaseEnv` so callers fall back to read-only sample data.
   ========================================================================== */

export interface FirebaseEnvResult {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  siteUrl: string;
  gaId: string;
  adsenseClientId: string;
  missingKeys: string[];
  hasValidFirebaseEnv: boolean;
  isFallbackMode: boolean;
}

const REQUIRED_FIREBASE_KEYS = [
  'NEXT_PUBLIC_FIREBASE_API_KEY',
  'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
  'NEXT_PUBLIC_FIREBASE_APP_ID'
] as const;

let warnedOnce = false;

export function getValidatedEnv(): FirebaseEnvResult {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '';
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '';
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '';
  const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '';
  const messagingSenderId = process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '';
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://jnvtimes.in';
  const gaId = process.env.NEXT_PUBLIC_GA_ID || '';
  const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '';

  const values: Record<(typeof REQUIRED_FIREBASE_KEYS)[number], string> = {
    NEXT_PUBLIC_FIREBASE_API_KEY: apiKey,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: authDomain,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: projectId,
    NEXT_PUBLIC_FIREBASE_APP_ID: appId
  };

  const missingKeys = REQUIRED_FIREBASE_KEYS.filter((k) => !values[k]);
  const hasValidFirebaseEnv = missingKeys.length === 0;

  if (!hasValidFirebaseEnv && !warnedOnce) {
    warnedOnce = true;
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        `[JNV Times] Missing Firebase env keys (${missingKeys.join(', ')}). Copy .env.local.example to .env.local. Running safely in sample-data fallback mode.`
      );
    }
  }

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket,
    messagingSenderId,
    appId,
    siteUrl,
    gaId,
    adsenseClientId,
    missingKeys,
    hasValidFirebaseEnv,
    isFallbackMode: !hasValidFirebaseEnv
  };
}
