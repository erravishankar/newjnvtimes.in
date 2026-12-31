'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLanguage } from '../../components/LanguageProvider';
import { formatAuthError, resetPassword, signInWithEmail, signInWithGoogle } from '../../../lib/auth';

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const rawNext = searchParams.get('next') || '';
  const safeNext =
    rawNext.startsWith('/admin') && !rawNext.startsWith('//') ? rawNext : '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const syncSessionAndRedirect = async (
    getToken: () => Promise<string>,
    getClaims: () => Promise<Record<string, unknown>>
  ) => {
    const [idToken, claims] = await Promise.all([getToken(), getClaims()]);
    if (claims.admin !== true) {
      setError(
        isHi
          ? 'इस खाते में एडमिन अनुमति (admin: true) नहीं है।'
          : 'This account does not have admin privileges (admin: true claim required).'
      );
      setBusy(false);
      return;
    }
    const res = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken })
    });
    if (!res.ok) {
      setError(
        isHi
          ? 'सेशन बनाने में त्रुटि हुई। कृपया पुनः प्रयास करें।'
          : 'Failed to create admin session. Please try again.'
      );
      setBusy(false);
      return;
    }
    router.replace(safeNext);
    router.refresh();
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const cred = await signInWithEmail(email, password);
      await syncSessionAndRedirect(
        () => cred.user.getIdToken(),
        async () => (await cred.user.getIdTokenResult()).claims
      );
    } catch (err) {
      setError(formatAuthError(err, lang));
      setBusy(false);
    }
  };

  const onGoogle = async () => {
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const cred = await signInWithGoogle();
      await syncSessionAndRedirect(
        () => cred.user.getIdToken(),
        async () => (await cred.user.getIdTokenResult()).claims
      );
    } catch (err) {
      setError(formatAuthError(err, lang));
      setBusy(false);
    }
  };

  const onReset = async () => {
    setError('');
    setInfo('');
    if (!email.trim()) {
      setError(isHi ? 'पहले अपना ईमेल पता दर्ज करें।' : 'Enter your email address first.');
      return;
    }
    setBusy(true);
    try {
      await resetPassword(email);
      setInfo(isHi ? 'रीसेट लिंक ईमेल पर भेज दिया गया।' : 'Password reset link sent.');
    } catch (err) {
      setError(formatAuthError(err, lang));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="container max-w-md">
        <form onSubmit={onSubmit} className="panel-card glass p-8">
          <span className="badge badge-new w-fit">Protected Admin Auth</span>
          <h1 className="page-title text-3xl">{isHi ? 'एडमिन लॉगिन' : 'Admin Login'}</h1>
          <button
            type="button"
            disabled={busy}
            onClick={onGoogle}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border text-sm font-semibold"
            style={{ background: '#FFFFFF', color: '#0F172A', borderColor: 'rgba(148,163,184,0.35)' }}
          >
            {isHi ? 'Google से जारी रखें' : 'Continue with Google'}
          </button>
          <input
            type="email"
            className="control-input"
            required
            placeholder="admin@jnvtimes.in"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            className="control-input"
            required
            placeholder={isHi ? 'पासवर्ड' : 'Password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            onClick={onReset}
            disabled={busy}
            className="self-end text-xs font-medium"
            style={{ color: 'var(--cyan-text)' }}
          >
            {isHi ? 'पासवर्ड भूल गए?' : 'Forgot password?'}
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? (isHi ? 'साइन इन हो रहा है…' : 'Signing in…') : isHi ? 'साइन इन करें' : 'Sign In'}
          </button>
          {error ? <p className="form-status err">{error}</p> : null}
          {info ? <p className="form-status ok">{info}</p> : null}
        </form>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<main className="page-shell"><div className="container max-w-md" /></main>}>
      <AdminLoginForm />
    </Suspense>
  );
}
