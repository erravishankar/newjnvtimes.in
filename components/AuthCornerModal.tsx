'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  LogOut,
  Mail,
  MessageSquarePlus,
  Shield,
  Sparkles,
  X
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { useAuth } from './AuthProvider';
import {
  formatAuthError,
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  signUpWithEmail
} from '../lib/auth';

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.92-1.77 3.03-4.38 3.03-7.48 0-.72-.06-1.42-.18-2.09H12z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.76 0 5.08-.91 6.77-2.47l-3.3-2.56c-.91.61-2.08.98-3.47.98-2.67 0-4.93-1.8-5.74-4.22H2.85v2.65C4.53 19.72 8 22 12 22z"
      />
      <path
        fill="#4A90E2"
        d="M6.26 13.73A5.99 5.99 0 0 1 5.95 12c0-.6.11-1.18.31-1.73V7.62H2.85A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.38l3.19-2.65z"
      />
      <path
        fill="#FBBC05"
        d="M12 6.05c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.07 2.99 14.76 2 12 2 8 2 4.53 4.28 2.85 7.62l3.41 2.65c.81-2.42 3.07-4.22 5.74-4.22z"
      />
    </svg>
  );
}

export function AuthCornerModal() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const { user, isAdmin, modalOpen, closeModal, modalTab, setModalTab } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState<'student' | 'affiliate' | 'alumni' | 'teacher'>('student');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Focus management & Escape dismissal
  useEffect(() => {
    if (!modalOpen) return;
    setError('');
    setInfo('');
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus?.();
    };
  }, [modalOpen, closeModal]);

  if (!modalOpen) return null;

  const handleGoogle = async () => {
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(formatAuthError(err, lang));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      if (modalTab === 'signup') {
        const cleanDigits = phone.replace(/\D/g, '').slice(-10);
        if (phone.trim() && !/^[6-9]\d{9}$/.test(cleanDigits)) {
          setError(
            isHi
              ? 'कृपया 10-अंकीय मान्य भारतीय मोबाइल नंबर दर्ज करें।'
              : 'Please enter a valid 10-digit Indian mobile number.'
          );
          setBusy(false);
          return;
        }
        const cred = await signUpWithEmail(email, password);
        if (cleanDigits) {
          const idToken = await cred.user.getIdToken();
          void fetch('/api/whatsapp/welcome', {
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
        setInfo(
          isHi
            ? 'खाता बन गया! आपका स्वागत है।'
            : 'Account created! Welcome to JNV Times.'
        );
      } else {
        await signInWithEmail(email, password);
      }
      setPassword('');
    } catch (err) {
      setError(formatAuthError(err, lang));
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setError('');
    setInfo('');
    if (!email.trim()) {
      setError(
        isHi
          ? 'पासवर्ड रीसेट लिंक के लिए पहले अपना ईमेल दर्ज करें।'
          : 'Enter your email address above first to receive a reset link.'
      );
      return;
    }
    setBusy(true);
    try {
      await resetPassword(email);
      setInfo(
        isHi
          ? 'पासवर्ड रीसेट लिंक आपके ईमेल पर भेज दिया गया है।'
          : 'Password reset link sent to your email inbox.'
      );
    } catch (err) {
      setError(formatAuthError(err, lang));
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOutUser();
      closeModal();
    } catch (err) {
      setError(formatAuthError(err, lang));
    } finally {
      setBusy(false);
    }
  };

  const initial = (user?.displayName || user?.email || 'N').charAt(0).toUpperCase();

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center p-3 sm:items-start sm:justify-end sm:p-5 sm:pt-[76px]"
      style={{ background: 'var(--bg-backdrop)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-corner-title"
        className="w-full max-w-[380px] rounded-2xl border p-5 shadow-2xl"
        style={{
          background: 'var(--bg-modal)',
          borderColor: 'var(--border-glow)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(0, 240, 255, 0.14)'
        }}
      >
        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <span className="badge badge-new mb-2 w-fit">
              <Sparkles size={11} />
              {user
                ? isAdmin
                  ? isHi
                    ? 'एडमिन खाता'
                    : 'Admin Account'
                  : isHi
                    ? 'नवोदयन सदस्य'
                    : 'Navodayan Account'
                : 'jnvtimes.in'}
            </span>
            <h2 id="auth-corner-title" className="text-lg font-bold tracking-tight">
              {user
                ? isHi
                  ? 'आपका प्रोफ़ाइल'
                  : 'Your Account'
                : modalTab === 'signup'
                  ? isHi
                    ? 'नया खाता बनाएँ'
                    : 'Create Account'
                  : isHi
                    ? 'साइन इन करें'
                    : 'Welcome Back'}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeModal}
            aria-label={isHi ? 'पॉपअप बंद करें' : 'Close sign-in popup'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
          >
            <X size={16} />
          </button>
        </div>

        {user ? (
          /* Signed-in Profile View */
          <div className="flex flex-col gap-4">
            <div
              className="flex items-center gap-3 rounded-xl border p-3"
              style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-input)' }}
            >
              {user.photoURL ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.photoURL}
                  alt=""
                  width={44}
                  height={44}
                  className="h-11 w-11 rounded-full border object-cover"
                  style={{ borderColor: 'var(--border-glow)' }}
                />
              ) : (
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base font-bold"
                  style={{ background: 'var(--cyan-soft)', color: 'var(--cyan-text)' }}
                >
                  {initial}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <strong className="truncate text-sm">
                    {user.displayName || (isHi ? 'नवोदयन' : 'Navodayan')}
                  </strong>
                  {isAdmin ? (
                    <span className="badge badge-verified" style={{ padding: '2px 6px', fontSize: '0.62rem' }}>
                      Admin
                    </span>
                  ) : null}
                </div>
                <span className="block truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                  {user.email}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {isAdmin ? (
                <Link
                  href="/admin"
                  onClick={closeModal}
                  className="btn btn-primary btn-sm justify-start"
                >
                  <Shield size={15} />
                  {isHi ? 'एडमिन डैशबोर्ड खोलें' : 'Open Admin Dashboard'}
                </Link>
              ) : null}
              <Link
                href="/resources"
                onClick={closeModal}
                className="btn btn-ghost btn-sm justify-start"
              >
                <Bookmark size={15} />
                {isHi ? 'बुकमार्क और संसाधन' : 'Resources & Bookmarks'}
              </Link>
              <Link
                href="/contribute"
                onClick={closeModal}
                className="btn btn-ghost btn-sm justify-start"
              >
                <MessageSquarePlus size={15} />
                {isHi ? 'कैंपस समाचार भेजें' : 'Submit Campus News'}
              </Link>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={busy}
              className="btn btn-danger btn-sm w-full"
            >
              <LogOut size={15} />
              {isHi ? 'साइन आउट करें' : 'Sign Out'}
            </button>
          </div>
        ) : (
          /* Signed-out Sign-In / Sign-Up View */
          <div className="flex flex-col gap-3.5">
            <button
              type="button"
              onClick={handleGoogle}
              disabled={busy}
              className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-full border px-4 text-sm font-semibold transition hover:brightness-110 disabled:opacity-60"
              style={{
                background: '#FFFFFF',
                color: '#0F172A',
                borderColor: 'rgba(148, 163, 184, 0.35)'
              }}
            >
              <GoogleMark />
              <span>{isHi ? 'Google से जारी रखें' : 'Continue with Google'}</span>
            </button>

            <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-subtle)' }}>
              <span className="h-px flex-1" style={{ background: 'var(--border-subtle)' }} />
              <span>{isHi ? 'या ईमेल से' : 'OR WITH EMAIL'}</span>
              <span className="h-px flex-1" style={{ background: 'var(--border-subtle)' }} />
            </div>

            {/* Sign In / Sign Up Tab Toggle */}
            <div
              role="tablist"
              className="grid grid-cols-2 gap-1 rounded-full border p-1"
              style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-input)' }}
            >
              {(['signin', 'signup'] as const).map((tab) => {
                const active = modalTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setModalTab(tab);
                      setError('');
                      setInfo('');
                    }}
                    className="rounded-full py-1.5 text-xs font-semibold transition"
                    style={{
                      background: active ? 'var(--cyan-soft)' : 'transparent',
                      color: active ? 'var(--cyan-text)' : 'var(--text-muted)'
                    }}
                  >
                    {tab === 'signin'
                      ? isHi
                        ? 'साइन इन'
                        : 'Sign In'
                      : isHi
                        ? 'साइन अप'
                        : 'Sign Up'}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleEmailSubmit} className="flex flex-col gap-2.5">
              {modalTab === 'signup' ? (
                <>
                  <input
                    type="text"
                    autoComplete="name"
                    placeholder={isHi ? 'पूरा नाम (वैकल्पिक)' : 'Full Name (optional)'}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="control-input text-sm"
                  />
                  <input
                    type="tel"
                    autoComplete="tel"
                    placeholder={
                      isHi
                        ? 'WhatsApp / मोबाइल नंबर (10 अंक, वैकल्पिक)'
                        : 'WhatsApp / Mobile (10 digits, optional)'
                    }
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="control-input text-sm font-mono"
                  />
                  <select
                    value={purpose}
                    onChange={(e) =>
                      setPurpose(e.target.value as 'student' | 'affiliate' | 'alumni' | 'teacher')
                    }
                    className="control-input text-sm"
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
                required
                autoComplete="email"
                placeholder={isHi ? 'आपका ईमेल पता' : 'you@example.com'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="control-input text-sm"
              />
              <input
                type="password"
                required
                minLength={6}
                autoComplete={modalTab === 'signup' ? 'new-password' : 'current-password'}
                placeholder={isHi ? 'पासवर्ड (न्यूनतम 6 अक्षर)' : 'Password (min 6 chars)'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="control-input text-sm"
              />

              {modalTab === 'signin' ? (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={busy}
                  className="self-end text-xs font-medium hover:underline"
                  style={{ color: 'var(--cyan-text)' }}
                >
                  {isHi ? 'पासवर्ड भूल गए?' : 'Forgot password?'}
                </button>
              ) : null}

              <button type="submit" disabled={busy} className="btn btn-primary w-full">
                <Mail size={15} />
                {busy
                  ? isHi
                    ? 'प्रतीक्षा करें…'
                    : 'Please wait…'
                  : modalTab === 'signup'
                    ? isHi
                      ? 'खाता बनाएँ'
                      : 'Create Account'
                    : isHi
                      ? 'साइन इन करें'
                      : 'Sign In'}
              </button>
            </form>

            {error ? (
              <div className="eligibility-result ineligible text-xs" role="alert">
                {error}
              </div>
            ) : null}
            {info ? (
              <div className="eligibility-result eligible text-xs" aria-live="polite">
                {info}
              </div>
            ) : null}

            <p className="text-center text-[11px]" style={{ color: 'var(--text-subtle)' }}>
              {isHi
                ? 'सुरक्षित Firebase Authentication द्वारा संचालित।'
                : 'Secured by Firebase Authentication. No spam.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
