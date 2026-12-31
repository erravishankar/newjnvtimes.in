#!/usr/bin/env node
/**
 * One-Off Admin Custom Claim Script (/scripts/set-admin-claim.ts)
 *
 * Usage:
 *   Grant admin : FIREBASE_SERVICE_ACCOUNT_JSON='...' npx tsx scripts/set-admin-claim.ts --uid=<FIREBASE_UID>
 *   Revoke admin: FIREBASE_SERVICE_ACCOUNT_JSON='...' npx tsx scripts/set-admin-claim.ts --uid=<FIREBASE_UID> --revoke
 *
 * Guardrails:
 *   - Reads FIREBASE_SERVICE_ACCOUNT_JSON strictly from env (never commit keys).
 *   - Verifies user exists first via getUser(uid).
 *   - Preserves all existing customClaims before toggling `admin`.
 */

import path from 'node:path';

export interface ClaimTargetUser {
  uid: string;
  email?: string;
  customClaims?: Record<string, unknown>;
}

export function buildUpdatedClaims(
  existing: Record<string, unknown> | undefined,
  shouldRevoke: boolean
): Record<string, unknown> {
  return { ...(existing ?? {}), admin: !shouldRevoke };
}

function parseArg(prefix: string): string | null {
  const hit = process.argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length).trim() : null;
}

async function main() {
  const uid = parseArg('--uid=');
  const shouldRevoke = process.argv.includes('--revoke');

  if (!uid) {
    console.error('Usage: npx tsx scripts/set-admin-claim.ts --uid=<FIREBASE_UID> [--revoke]');
    process.exit(1);
  }

  const rawCred = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!rawCred) {
    console.error('ERROR: FIREBASE_SERVICE_ACCOUNT_JSON env var is required.');
    process.exit(1);
  }

  const modName = 'firebase-admin';
  const admin = (await import(/* webpackIgnore: true */ modName)).default as {
    apps: unknown[];
    initializeApp: (opts?: unknown) => unknown;
    credential: { cert: (json: unknown) => unknown };
    auth: (app?: unknown) => {
      getUser: (id: string) => Promise<ClaimTargetUser>;
      setCustomUserClaims: (id: string, claims: Record<string, unknown>) => Promise<void>;
    };
  };

  const app =
    admin.apps.length > 0
      ? admin.apps[0]
      : admin.initializeApp({
          credential: admin.credential.cert(JSON.parse(rawCred))
        });

  const auth = admin.auth(app);
  const user = await auth.getUser(uid);
  console.log(`Target User : ${user.uid} (${user.email || 'no email'})`);

  const updated = buildUpdatedClaims(user.customClaims, shouldRevoke);
  await auth.setCustomUserClaims(uid, updated);

  console.log(`Action      : ${shouldRevoke ? 'REVOKED admin' : 'GRANTED admin'}`);
  console.log('Claims      :', JSON.stringify(updated));
  console.log('Reminder    : Sign out and sign back in (or call getIdToken(true)) so the updated admin claim appears in the ID token.');
}

const isMain =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith('set-admin-claim.ts');

if (isMain) {
  main().catch((err) => {
    console.error('Failed to update admin claim:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
