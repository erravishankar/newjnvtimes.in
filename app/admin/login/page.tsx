'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, isFirebaseReady } from '../../../lib/firebase';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (!isFirebaseReady || !auth) {
        setError('Firebase Auth not configured. Check .env.local.');
        return;
      }
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.push('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="container max-w-md">
        <form onSubmit={onSubmit} className="panel-card glass p-8">
          <span className="badge badge-new w-fit">Protected Admin Auth</span>
          <h1 className="page-title text-3xl">Admin Login</h1>
          <input type="email" className="control-input" required placeholder="admin@jnvtimes.in" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" className="control-input" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign In'}</button>
          {error ? <p className="form-status err">{error}</p> : null}
        </form>
      </div>
    </main>
  );
}
