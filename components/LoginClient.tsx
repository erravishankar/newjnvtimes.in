'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuth } from './AuthProvider';
import { useLanguage } from './LanguageProvider';
import {
  formatAuthError,
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail
} from '../lib/auth';

export function LoginClient({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState<'student' | 'affiliate' | 'alumni' | 'teacher'>('student');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [restoring, setRestoring] = useState(false);

  // If the user is already signed in via Firebase client auth, sync __session
  // and redirect straight to `nextPath` so they never have to log in twice.
  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;
    setRestoring(true);
    (async () => {
      try {
        const idToken = await user.getIdToken();
        const res = await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken })
        });
        if (!cancelled && res.ok) {
          router.replace(nextPath);
          router.refresh();
          return;
        }
      } catch {
        // fall back to showing login form
      }
      if (!cancelled) setRestoring(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, nextPath, router]);

  const syncSessionAndRedirect = async (getToken: () => Promise<string>) => {
    const idToken = await getToken();
    await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken })
    });
    router.replace(nextPath);
    router.refresh();
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    const cleanDigits = phone.replace(/\D/g, '').slice(-10);
    if (tab === 'signup' && phone.trim() && !/^[6-9]\d{9}$/.test(cleanDigits)) {
      setError(
        isHi
          ? 'कृपया 10-अंकीय मान्य भारतीय मोबाइल नंबर दर्ज करें।'
          : 'Please enter a valid 10-digit Indian mobile number.'
      );
      return;
    }
    setBusy(true);
    try {
      const cred =
        tab === 'signup'
          ? await signUpWithEmail(email, password)
          : await signInWithEmail(email, password);
      if (tab === 'signup' && cleanDigits) {
        const idToken = await cred.user.getIdToken();
        await fetch('/api/whatsapp/welcome', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`
          },
          body: JSON.stringify({
            phone: cleanDigits,
            displayName: fullName.trim() || undefined,
            purpose
          })
        }).catch(() => undefined);
      }
      await syncSessionAndRedirect(() => cred.user.getIdToken());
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
      await syncSessionAndRedirect(() => cred.user.getIdToken());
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

  if (restoring) {
    return (
      <div className="panel-card glass items-center p-8 text-center" style={{ gap: 12 }}>
        <Loader2 size={24} className="animate-spin" style={{ color: 'var(--cyan-text)' }} />
        <strong className="text-base">
          {isHi ? 'आपका सेशन सत्यापित हो रहा है…' : 'Restoring your active session…'}
        </strong>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {isHi ? 'सीधे चेकआउट पर जा रहे हैं।' : `Redirecting you to ${nextPath}`}
        </p>
      </div>
    );
  }

  return (
    <div className="panel-card glass p-8" style={{ gap: 16 }}>
      <div className="flex items-center justify-between gap-2">
        <span className="badge badge-new w-fit">
          {isHi ? 'छात्र / खरीदार लॉगिन' : 'Student & Buyer Sign In'}
        </span>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          jnvtimes.in
        </span>
      </div>

      <h1 className="page-title text-2xl sm:text-3xl">
        {tab === 'signup'
          ? isHi
            ? 'नया खाता बनाएं'
            : 'Create Your Account'
          : isHi
            ? 'JNV Times में साइन इन करें'
            : 'Sign In to JNV Times'}
      </h1>

      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
        {nextPath === '/checkout'
          ? isHi
            ? 'अपना ऑर्डर और PayU भुगतान पूरा करने के लिए साइन इन करें।'
            : 'Sign in to complete your cart checkout and PayU payment.'
          : isHi
            ? 'अपने कोर्स, ऑर्डर और स्टडी प्रोग्रेस तक पहुंचने के लिए साइन इन करें।'
            : 'Sign in to access your courses, orders, and study progress.'}
      </p>

      <div className="grid grid-cols-2 gap-2 rounded-full p-1" style={{ background: 'var(--bg-chip)' }}>
        <button
          type="button"
          onClick={() => {
            setTab('signin');
            setError('');
          }}
          className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full text-xs font-bold ${
            tab === 'signin' ? 'btn-primary' : ''
          }`}
        >
          <LogIn size={14} />
          {isHi ? 'साइन इन' : 'Sign In'}
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('signup');
            setError('');
          }}
          className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full text-xs font-bold ${
            tab === 'signup' ? 'btn-primary' : ''
          }`}
        >
          <UserPlus size={14} />
          {isHi ? 'नया खाता' : 'Sign Up'}
        </button>
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={onGoogle}
        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border text-sm font-semibold"
        style={{ background: '#FFFFFF', color: '#0F172A', borderColor: 'rgba(148,163,184,0.35)' }}
      >
        {busy ? <Loader2 size={15} className="animate-spin" /> : null}
        <span>{isHi ? 'Google से जारी रखें' : 'Continue with Google'}</span>
      </button>

      <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
        <span className="h-px flex-1" style={{ background: 'var(--border-subtle)' }} />
        <span>{isHi ? 'या ईमेल से' : 'OR WITH EMAIL'}</span>
        <span className="h-px flex-1" style={{ background: 'var(--border-subtle)' }} />
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        {tab === 'signup' ? (
          <>
            <input
              type="text"
              className="control-input min-h-[44px]"
              placeholder={isHi ? 'पूरा नाम (वैकल्पिक)' : 'Full Name (optional)'}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <input
              type="tel"
              className="control-input min-h-[44px] font-mono"
              placeholder={
                isHi
                  ? 'WhatsApp / मोबाइल नंबर (10 अंक, वैकल्पिक)'
                  : 'WhatsApp / Mobile (10 digits, optional)'
              }
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <select
              value={purpose}
              onChange={(e) =>
                setPurpose(e.target.value as 'student' | 'affiliate' | 'alumni' | 'teacher')
              }
              className="control-input min-h-[44px]"
              aria-label={isHi ? 'उद्देश्य चुनें' : 'Select your purpose'}
            >
              <option value="student">{isHi ? 'उद्देश्य: छात्र / परीक्षा तैयारी' : 'Purpose: Student / Exam Prep'}</option>
              <option value="affiliate">{isHi ? 'उद्देश्य: एफिलिएट पार्टनर' : 'Purpose: Affiliate Partner'}</option>
              <option value="alumni">{isHi ? 'उद्देश्य: JNV पूर्व छात्र' : 'Purpose: JNV Alumni'}</option>
              <option value="teacher">{isHi ? 'उद्देश्य: शिक्षक' : 'Purpose: Teacher'}</option>
            </select>
          </>
        ) : null}
        <input
          type="email"
          className="control-input min-h-[44px]"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          className="control-input min-h-[44px]"
          required
          minLength={6}
          placeholder={isHi ? 'पासवर्ड (कम से कम 6 अक्षर)' : 'Password (min 6 characters)'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {tab === 'signin' ? (
          <button
            type="button"
            onClick={onReset}
            disabled={busy}
            className="self-end text-xs font-medium"
            style={{ color: 'var(--cyan-text)' }}
          >
            {isHi ? 'पासवर्ड भूल गए?' : 'Forgot password?'}
          </button>
        ) : null}

        <button type="submit" className="btn btn-primary min-h-[44px] justify-center" disabled={busy}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : null}
          <span>
            {busy
              ? isHi
                ? 'प्रतीक्षा करें…'
                : 'Please wait…'
              : tab === 'signup'
                ? isHi
                  ? 'खाता बनाएं'
                  : 'Create Account'
                : isHi
                  ? 'साइन इन करें'
                  : 'Sign In'}
          </span>
        </button>
      </form>

      {error ? <p className="form-status err">{error}</p> : null}
      {info ? <p className="form-status ok">{info}</p> : null}

      <div className="flex items-center justify-between pt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
        <span className="inline-flex items-center gap-1">
          <ShieldCheck size={13} />
          Secure Firebase Auth
        </span>
        <Link href="/cart" className="underline" style={{ color: 'var(--cyan-text)' }}>
          {isHi ? 'कार्ट पर वापस जाएं' : 'Back to Cart'}
        </Link>
      </div>
    </div>
  );
}
