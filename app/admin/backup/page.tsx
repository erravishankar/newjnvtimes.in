'use client';

import { useState } from 'react';
import Link from 'next/link';
import { collection, doc, getDocs, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseReady } from '../../../lib/firebase';

type CollectionName = 'notices' | 'schools' | 'resources' | 'submissions' | 'quizzes' | 'alumni';
const COLS: CollectionName[] = ['notices', 'schools', 'resources', 'submissions', 'quizzes', 'alumni'];

export default function AdminBackupPage() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<Record<CollectionName, Record<string, unknown>[]> | null>(null);

  const handleExport = async () => {
    setBusy(true);
    setError('');
    setStatus('');
    try {
      if (!isFirebaseReady || !db || !auth) {
        setError('Firebase is not initialized. Check your .env.local keys.');
        return;
      }
      if (!auth.currentUser) {
        setError('Sign in at /admin/login before exporting.');
        return;
      }
      const collections: Record<string, unknown[]> = {};
      for (const name of COLS) {
        const snap = await getDocs(collection(db, name));
        collections[name] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }
      const payload = {
        app: 'jnvtimes.in',
        version: 1,
        exportedAt: new Date().toISOString(),
        collections
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `jnvtimes-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus('Backup JSON downloaded cleanly.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleFilePick = async (file: File | null) => {
    setPreview(null);
    setError('');
    setStatus('');
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const cols = parsed?.collections || parsed;
      const next: Record<CollectionName, Record<string, unknown>[]> = {
        notices: Array.isArray(cols?.notices) ? cols.notices : [],
        schools: Array.isArray(cols?.schools) ? cols.schools : [],
        resources: Array.isArray(cols?.resources) ? cols.resources : [],
        submissions: Array.isArray(cols?.submissions) ? cols.submissions : [],
        quizzes: Array.isArray(cols?.quizzes) ? cols.quizzes : [],
        alumni: Array.isArray(cols?.alumni) ? cols.alumni : []
      };
      setPreview(next);
      setStatus('Dry-run preview ready. Review counts before restoring.');
    } catch {
      setError('Invalid JSON backup file.');
    }
  };

  const handleRestore = async () => {
    if (!preview) return;
    setBusy(true);
    setError('');
    try {
      if (!isFirebaseReady || !db || !auth) {
        setError('Firebase is not initialized. Check your .env.local keys.');
        return;
      }
      if (!auth.currentUser) {
        setError('Sign in at /admin/login before restoring.');
        return;
      }
      let written = 0;
      for (const name of COLS) {
        for (const item of preview[name]) {
          const id = String(item.slug || item.id || `${name}-${Date.now()}`);
          await setDoc(doc(db, name, id), item, { merge: true });
          written++;
        }
      }
      setStatus(`Restore complete — ${written} records written/merged.`);
      setPreview(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Restore failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 820 }}>
        <section className="panel-card glass" style={{ padding: 28 }}>
          <span className="badge badge-new" style={{ width: 'fit-content' }}>Admin Maintenance</span>
          <h1 className="page-title" style={{ fontSize: '1.9rem' }}>Data Export &amp; Backup</h1>
          <p className="panel-desc">Download a timestamped JSON snapshot or restore with a dry-run preview count.</p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="btn btn-primary" disabled={busy} onClick={handleExport}>
              Export All Data (JSON)
            </button>
            <Link href="/admin" className="btn btn-ghost">← Back to Admin</Link>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', width: '100%' }} />

          <div className="field">
            <label htmlFor="bk-file" className="field-label">Import / Restore from JSON (Dry-Run Preview)</label>
            <input
              id="bk-file"
              type="file"
              accept="application/json,.json"
              className="control-input"
              style={{ padding: 8 }}
              onChange={(e) => handleFilePick(e.target.files?.[0] ?? null)}
            />
          </div>

          {preview ? (
            <div className="eligibility-result verify">
              <strong>Dry-Run Preview</strong>
              <span>
                Notices: {preview.notices.length} · Schools: {preview.schools.length} · Resources:{' '}
                {preview.resources.length} · Submissions: {preview.submissions.length} · Quizzes:{' '}
                {preview.quizzes.length} · Alumni: {preview.alumni.length}
              </span>
              <button type="button" className="btn btn-amber btn-sm" disabled={busy} onClick={handleRestore} style={{ width: 'fit-content' }}>
                Confirm Restore to Firestore
              </button>
            </div>
          ) : null}

          {error ? <div className="form-status err" role="alert">{error}</div> : null}
          {status ? <div className="form-status ok" role="status">{status}</div> : null}
        </section>
      </div>
    </main>
  );
}
