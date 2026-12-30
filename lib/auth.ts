/* ==========================================================================
   Firebase Auth Helpers for jnvtimes.in (/lib/auth.ts)
   - Spark-plan safe: zero extra Firestore reads.
   - Supports Google Sign-In (select_account), Email/Password Sign In/Up,
     and Password Reset emails with clean bilingual error messages.
   - Admin access is gated strictly by custom claim (`admin: true`) OR
     NEXT_PUBLIC_ADMIN_EMAILS allowlist (comma-separated).
   ========================================================================== */

import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type IdTokenResult,
  type User
} from 'firebase/auth';
import { auth, isFirebaseReady } from './firebase';

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

function getAdminAllowlist(): string[] {
  const raw = process.env.NEXT_PUBLIC_ADMIN_EMAILS || '';
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminUser(user: User | null, tokenResult?: IdTokenResult | null): boolean {
  if (!user) return false;
  if (tokenResult?.claims?.admin === true) return true;
  const email = (user.email || '').toLowerCase();
  if (!email) return false;
  const allowlist = getAdminAllowlist();
  return allowlist.length > 0 && allowlist.includes(email);
}

function assertAuthReady() {
  if (!isFirebaseReady || !auth) {
    throw new Error('auth/not-configured');
  }
  return auth;
}

export async function signInWithGoogle() {
  const firebaseAuth = assertAuthReady();
  return signInWithPopup(firebaseAuth, googleProvider);
}

export async function signInWithEmail(email: string, password: string) {
  const firebaseAuth = assertAuthReady();
  return signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
}

export async function signUpWithEmail(email: string, password: string) {
  const firebaseAuth = assertAuthReady();
  return createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
}

export async function resetPassword(email: string) {
  const firebaseAuth = assertAuthReady();
  return sendPasswordResetEmail(firebaseAuth, email.trim());
}

export async function signOutUser() {
  if (!auth) return;
  return signOut(auth);
}

export function formatAuthError(err: unknown, lang: 'en' | 'hi'): string {
  const isHi = lang === 'hi';
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : err instanceof Error
        ? err.message
        : '';

  switch (code) {
    case 'auth/not-configured':
      return isHi
        ? 'Firebase Auth कॉन्फ़िगर नहीं है। .env.local कुंजियाँ जांचें।'
        : 'Firebase Auth is not configured. Please check your environment keys.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return isHi
        ? 'साइन-इन पॉपअप बंद कर दिया गया। कृपया पुनः प्रयास करें।'
        : 'Sign-in popup was closed before finishing. Please try again.';
    case 'auth/unauthorized-domain':
      return isHi
        ? 'यह डोमेन अधिकृत नहीं है। Firebase Console → Authentication → Settings → Authorized domains में jnvtimes.in जोड़ें।'
        : 'This domain is not authorized yet. Add jnvtimes.in under Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/account-exists-with-different-credential':
      return isHi
        ? 'यह ईमेल पहले से किसी अन्य साइन-इन विधि से पंजीकृत है। कृपया उसी विधि (जैसे Email/Password या Google) से लॉगिन करें।'
        : 'An account already exists with this email using a different sign-in method. Please sign in with that provider instead.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return isHi
        ? 'ईमेल या पासवर्ड गलत है। कृपया पुनः जांचें।'
        : 'Invalid email or password. Please double-check and try again.';
    case 'auth/email-already-in-use':
      return isHi
        ? 'यह ईमेल पहले से पंजीकृत है। कृपया Sign In टैब का उपयोग करें।'
        : 'This email is already registered. Switch to Sign In to continue.';
    case 'auth/weak-password':
      return isHi
        ? 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
        : 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return isHi
        ? 'कृपया एक मान्य ईमेल पता दर्ज करें।'
        : 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return isHi
        ? 'बहुत अधिक प्रयास हुए। कृपया कुछ मिनट बाद पुनः प्रयास करें।'
        : 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return isHi
        ? 'नेटवर्क समस्या आई। कृपया अपना इंटरनेट कनेक्शन जांचें।'
        : 'Network error. Please check your internet connection and retry.';
    default:
      return isHi
        ? 'लॉगिन पूरा नहीं हो सका। कृपया पुनः प्रयास करें।'
        : 'Authentication failed. Please try again.';
  }
}
