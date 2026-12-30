'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../../components/LanguageProvider';
import { formatAuthError, resetPassword, signInWithEmail, signInWithGoogle } from '../../../lib/auth';

export default function AdminLoginPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await signInWithEmail(email, password);
      router.push('/admin');
    } catch (err) {
      setError(formatAuthError(err, lang));
    } finally {
      setBusy(false);
    }
  };

  const onGoogle = async () => {
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await signInWithGoogle();
      router.push('/admin');
    } catch (err) {
      setError(formatAuthError(err, lang));
    } finally {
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
          <button type="button" onClick={onReset} disabled={busy} className="self-end text-xs font-medium" style={{ color: 'var(--cyan-text)' }}>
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
