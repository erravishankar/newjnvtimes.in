'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../../components/AuthProvider';
import { useLanguage } from '../../components/LanguageProvider';
import {
  formatAuthError,
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
  signOutUser
} from '../../../lib/auth';

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const rawNext = searchParams.get('next') || '';
  const safeNext =
    rawNext.startsWith('/admin') && !rawNext.startsWith('//') ? rawNext : '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [activeHasAdminClaim, setActiveHasAdminClaim] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!user) {
      setActiveHasAdminClaim(null);
      return;
    }
    user
      .getIdTokenResult(true)
      .then((res) => {
        if (!cancelled) {
          setActiveHasAdminClaim(res.claims?.admin === true);
        }
      })
      .catch(() => {
        if (!cancelled) setActiveHasAdminClaim(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const syncSessionAndRedirect = async (
    getToken: () => Promise<string>,
    getClaims: () => Promise<Record<string, unknown>>
  ) => {
    const [idToken, claims] = await Promise.all([getToken(), getClaims()]);
    if (claims.admin !== true) {
      setError(
        isHi
          ? 'इस खाते में एडमिन अनुमति (admin: true) नहीं है। कृपया अधिकृत एडमिन खाते से साइन इन करें।'
          : 'This account does not have admin privileges (admin: true custom claim required).'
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
          ? 'एडमिन सेशन बनाने में त्रुटि हुई। कृपया पुनः प्रयास करें।'
          : 'Failed to create verified admin session. Please try again.'
      );
      setBusy(false);
      return;
    }
    router.replace(safeNext);
    router.refresh();
  };

  const handleContinueAsActiveAdmin = async () => {
    if (!user) return;
    setError('');
    setBusy(true);
    try {
      await syncSessionAndRedirect(
        () => user.getIdToken(true),
        async () => (await user.getIdTokenResult(true)).claims
      );
    } catch (err) {
      setError(formatAuthError(err, lang));
      setBusy(false);
    }
  };

  const handleSwitchAccount = async () => {
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await signOutUser();
      await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => undefined);
      setActiveHasAdminClaim(null);
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const cred = await signInWithEmail(email, password);
      await syncSessionAndRedirect(
        () => cred.user.getIdToken(true),
        async () => (await cred.user.getIdTokenResult(true)).claims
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
        () => cred.user.getIdToken(true),
        async () => (await cred.user.getIdTokenResult(true)).claims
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
      setInfo(
        isHi
          ? 'पासवर्ड रीसेट लिंक आपके ईमेल पर भेज दिया गया है।'
          : 'Password reset link sent to your email.'
      );
    } catch (err) {
      setError(formatAuthError(err, lang));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="container max-w-5xl">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Left Panel: Enterprise Security Posture */}
          <section className="panel-card glass flex flex-col justify-between gap-6 p-7 lg:col-span-5">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="badge badge-new inline-flex items-center gap-1.5 w-fit">
                  <ShieldCheck size={13} />
                  Enterprise Admin Console
                </span>
                <span className="font-mono text-xs" style={{ color: 'var(--cyan-text)' }}>
                  jnvtimes.in
                </span>
              </div>

              <div>
                <h1 className="page-title text-2xl sm:text-3xl">
                  {isHi ? 'JNV Times एडमिन पोर्टल' : 'JNV Times Control Center'}
                </h1>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {isHi
                    ? 'ऑर्डर्स, कोर्सेस, कूपन, एफिलिएट पेआउट्स और कम्युनिटी मॉडरेशन के लिए शून्य-विश्वास (Zero-Trust) सुरक्षित प्रवेश।'
                    : 'Zero-trust administrative gateway for managing PayU orders, courses, coupons, affiliate payouts, and community moderation.'}
                </p>
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                <div
                  className="flex items-start gap-3 rounded-xl border p-3"
                  style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
                >
                  <Lock size={16} className="mt-0.5 shrink-0" style={{ color: 'var(--cyan-text)' }} />
                  <div className="text-xs">
                    <strong className="block">HttpOnly Session Enforcement</strong>
                    <span style={{ color: 'var(--text-muted)' }}>
                      Server-verified <code>__session</code> cookie via Firebase Admin SDK.
                    </span>
                  </div>
                </div>

                <div
                  className="flex items-start gap-3 rounded-xl border p-3"
                  style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
                >
                  <KeyRound size={16} className="mt-0.5 shrink-0" style={{ color: 'var(--cyan-text)' }} />
                  <div className="text-xs">
                    <strong className="block">Strict Custom Claim Gate</strong>
                    <span style={{ color: 'var(--text-muted)' }}>
                      Requires cryptographic <code>admin: true</code> token claim on every route &amp; action.
                    </span>
                  </div>
                </div>

                <div
                  className="flex items-start gap-3 rounded-xl border p-3"
                  style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
                >
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0" style={{ color: 'var(--verified)' }} />
                  <div className="text-xs">
                    <strong className="block">Audit-Logged Operations</strong>
                    <span style={{ color: 'var(--text-muted)' }}>
                      All settlements, clawbacks, and catalog edits are immutable and timestamped.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t pt-4 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 font-semibold underline"
                style={{ color: 'var(--cyan-text)' }}
              >
                <ArrowLeft size={14} />
                {isHi ? 'मुख्य वेबसाइट पर जाएं' : 'Return to Public Site'}
              </Link>
              <Link href="/login" className="underline" style={{ color: 'var(--text-muted)' }}>
                {isHi ? 'छात्र लॉगिन' : 'Student Login'}
              </Link>
            </div>
          </section>

          {/* Right Panel: Authentication Card */}
          <section className="panel-card glass flex flex-col justify-center gap-5 p-7 sm:p-8 lg:col-span-7">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--cyan-text)' }}>
                {isHi ? 'प्रमाणीकरण आवश्यक' : 'Administrator Authentication'}
              </span>
              <h2 className="mt-1 text-xl font-extrabold sm:text-2xl">
                {isHi ? 'अपने एडमिन खाते से साइन इन करें' : 'Sign in to continue'}
              </h2>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                Destination: <code>{safeNext}</code>
              </p>
            </div>

            {/* Active Session Banner */}
            {!authLoading && user ? (
              <div
                className="flex flex-col gap-3 rounded-2xl border p-4"
                style={{
                  borderColor:
                    activeHasAdminClaim === true
                      ? 'rgba(34, 197, 94, 0.35)'
                      : 'rgba(245, 158, 11, 0.35)',
                  background:
                    activeHasAdminClaim === true
                      ? 'rgba(34, 197, 94, 0.08)'
                      : 'rgba(245, 158, 11, 0.08)'
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 text-xs">
                    {activeHasAdminClaim === true ? (
                      <ShieldCheck size={16} className="mt-0.5 shrink-0" style={{ color: 'var(--verified)' }} />
                    ) : (
                      <ShieldAlert size={16} className="mt-0.5 shrink-0" style={{ color: '#fbbf24' }} />
                    )}
                    <div>
                      <strong className="block">
                        {activeHasAdminClaim === true
                          ? 'Active Admin Session Detected'
                          : activeHasAdminClaim === false
                            ? 'Signed in with Non-Admin Account'
                            : 'Checking Admin Permissions…'}
                      </strong>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {user.email || user.uid}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSwitchAccount}
                    disabled={busy}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <LogOut size={12} />
                    Switch Account
                  </button>
                </div>

                {activeHasAdminClaim === true ? (
                  <button
                    type="button"
                    onClick={handleContinueAsActiveAdmin}
                    disabled={busy}
                    className="btn btn-primary min-h-[42px] w-full justify-center"
                  >
                    {busy ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} />}
                    <span>Continue to {safeNext}</span>
                  </button>
                ) : null}
              </div>
            ) : null}

            <button
              type="button"
              disabled={busy}
              onClick={onGoogle}
              className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-full border text-sm font-semibold transition hover:brightness-95 disabled:opacity-60"
              style={{ background: '#FFFFFF', color: '#0F172A', borderColor: 'rgba(148,163,184,0.35)' }}
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : <GoogleMark />}
              <span>{isHi ? 'Google से जारी रखें' : 'Continue with Google'}</span>
            </button>

            <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
              <span className="h-px flex-1" style={{ background: 'var(--border-subtle)' }} />
              <span>{isHi ? 'या एडमिन ईमेल से' : 'OR SIGN IN WITH EMAIL'}</span>
              <span className="h-px flex-1" style={{ background: 'var(--border-subtle)' }} />
            </div>

            <form onSubmit={onSubmit} className="flex flex-col gap-3">
              <div className="field">
                <label className="field-label" htmlFor="admin-email">
                  {isHi ? 'एडमिन ईमेल' : 'Admin Email'}
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  className="control-input min-h-[44px]"
                  required
                  placeholder="admin@jnvtimes.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="field">
                <div className="flex items-center justify-between">
                  <label className="field-label" htmlFor="admin-password">
                    {isHi ? 'पासवर्ड' : 'Password'}
                  </label>
                  <button
                    type="button"
                    onClick={onReset}
                    disabled={busy}
                    className="text-xs font-medium"
                    style={{ color: 'var(--cyan-text)' }}
                  >
                    {isHi ? 'पासवर्ड भूल गए?' : 'Forgot password?'}
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="control-input min-h-[44px] pr-11"
                    required
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary mt-1 min-h-[46px] justify-center disabled:opacity-60"
                disabled={busy}
              >
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />}
                <span>
                  {busy
                    ? isHi
                      ? 'सत्यापन हो रहा है…'
                      : 'Verifying credentials…'
                    : isHi
                      ? 'एडमिन कंसोल में साइन इन करें'
                      : 'Sign In to Admin Console'}
                </span>
              </button>
            </form>

            {error ? (
              <p role="alert" className="form-status err">
                {error}
              </p>
            ) : null}
            {info ? (
              <p role="status" className="form-status ok">
                {info}
              </p>
            ) : null}

            <p className="text-center text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Protected by Firebase Admin SDK · Zero-Trust Custom Claims · https://jnvtimes.in
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <main className="page-shell">
          <div className="container max-w-5xl" />
        </main>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
