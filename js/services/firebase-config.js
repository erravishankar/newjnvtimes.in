/* ==========================================================================
   Firebase / Firestore Configuration for jnvtimes.in (Live Project Connected)
   - Reads from live `jnvtimes-in` Firebase Spark Plan project.
   - Public pages gracefully fall back to sample data if offline or empty.
   ========================================================================== */

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAOuzChASaxjMosoRyZtc3s1NhVxqYKqws',
  authDomain: 'jnvtimes-in.firebaseapp.com',
  projectId: 'jnvtimes-in',
  storageBucket: 'jnvtimes-in.firebasestorage.app',
  messagingSenderId: '54960172235',
  appId: '1:54960172235:web:22794d09a961ec2a9cff4e',
  emulatorHost: ''
};

export function getActiveFirebaseConfig() {
  const winCfg = typeof window !== 'undefined' && window.__JNV_FIREBASE__ ? window.__JNV_FIREBASE__ : null;
  const merged = { ...FIREBASE_CONFIG, ...(winCfg || {}) };
  const isConfigured = Boolean(merged.projectId && (merged.apiKey || merged.emulatorHost));
  return { ...merged, isConfigured };
}
