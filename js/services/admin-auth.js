/* ==========================================================================
   Firebase Email/Password Auth Client (REST Identity Toolkit API)
   - Live Mode (when firebase-config.js has apiKey + projectId):
       Strictly authenticates via Firebase Identity Toolkit REST API.
       Stores session ID token in sessionStorage (cleared on sign-out / tab close).
   - Mock Mode (before live keys are configured):
       Allows entering any valid admin preview email/password (6+ chars)
       clearly labelled as Demo Admin Preview so CRUD UI can be tested immediately.
   ========================================================================== */

import { getActiveFirebaseConfig } from './firebase-config.js';

const SESSION_KEY = 'jnvtimes-admin-session-v1';

export function getAdminSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || !s.email) return null;
    if (s.expiresAt && Date.now() > s.expiresAt) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

export function isAdminAuthenticated() {
  return Boolean(getAdminSession());
}

export function getAdminIdToken() {
  return getAdminSession()?.idToken || '';
}

export function signOutAdmin() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {}
}

export async function signInAdmin(email, password) {
  const cleanEmail = String(email || '').trim();
  const cleanPass = String(password || '');

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid admin email address.');
  }
  if (cleanPass.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const cfg = getActiveFirebaseConfig();

  // Live Firebase Email/Password Auth
  if (cfg.isConfigured && cfg.apiKey) {
    const endpoint = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(cfg.apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: cleanEmail,
        password: cleanPass,
        returnSecureToken: true
      })
    });
    const data = await res.json();
    if (!res.ok) {
      const msg = data?.error?.message || 'Invalid email or password.';
      throw new Error(msg.replace(/_/g, ' '));
    }

    const session = {
      mode: 'firebase',
      email: data.email,
      localId: data.localId,
      idToken: data.idToken,
      expiresAt: Date.now() + (Number(data.expiresIn) || 3600) * 1000
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  // Fallback Demo Preview Session (ONLY active when Firebase keys are not configured)
  const demoSession = {
    mode: 'demo',
    email: cleanEmail,
    localId: 'demo-admin',
    idToken: '',
    expiresAt: Date.now() + 2 * 60 * 60 * 1000 // 2 hours
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(demoSession));
  return demoSession;
}
