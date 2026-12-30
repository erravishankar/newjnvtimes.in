'use client';

import { useState } from 'react';
import Link from 'next/link';
import { auth, db, isFirebaseReady } from '../../../lib/firebase';
import { sampleAlumni, sampleNotices, sampleQuizzes, sampleResources, sampleSchools } from '../../../lib/seedData';
import { populateSampleData, type SeedImportReport } from '../../../lib/firebaseImport';

export default function AdminSeedPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState<SeedImportReport | null>(null);

  const handleSeed = async () => {
    setLoading(true);
    setError('');
    setReport(null);

    try {
      if (!isFirebaseReady || !db || !auth) {
        setError('Firebase is not initialized. Check your .env.local keys and restart the dev server.');
        return;
      }
      if (!auth.currentUser) {
        setError('Please sign in at /admin/login first before running the seed utility.');
        return;
      }
      const res = await populateSampleData(db);
      setReport(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to populate sample data.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 780 }}>
        <section className="panel-card glass" style={{ padding: 28 }}>
          <span className={`badge ${isFirebaseReady ? 'badge-verified' : 'badge-amber'}`} style={{ width: 'fit-content' }}>
            {isFirebaseReady ? 'Firebase Connected · jnvtimes-in' : 'Missing Firebase Env Keys'}
          </span>
          <h1 className="page-title" style={{ fontSize: '1.9rem' }}>
            Populate Sample Data
          </h1>
          <p className="panel-desc">
            Writes starter JNV records to Firestore using <code>setDoc</code> keyed by each item&apos;s{' '}
            <code>slug</code> so running it multiple times never creates duplicates.
          </p>

          <div className="modal-info-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
            <div className="modal-info-box"><span>notices</span><strong>{sampleNotices.length} notices</strong></div>
            <div className="modal-info-box"><span>schools</span><strong>{sampleSchools.length} JNVs</strong></div>
            <div className="modal-info-box"><span>resources</span><strong>{sampleResources.length} resources</strong></div>
            <div className="modal-info-box"><span>quizzes</span><strong>{sampleQuizzes.length} JNVST Qs</strong></div>
            <div className="modal-info-box"><span>alumni</span><strong>{sampleAlumni.length} profiles</strong></div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={loading}
              onClick={handleSeed}
            >
              {loading ? 'Populating Firestore…' : 'Populate Sample Data'}
            </button>
            <Link href="/admin" className="btn btn-ghost">
              ← Back to Admin
            </Link>
          </div>

          {error ? (
            <div className="eligibility-result ineligible" role="alert">
              <strong>Seed Error</strong>
              <span>{error}</span>
            </div>
          ) : null}

          {report ? (
            <div className="eligibility-result eligible" aria-live="polite">
              <strong>Sample Data Imported Successfully</strong>
              <span>Notices: <strong>{report.notices.created} created</strong>, {report.notices.updated} updated</span>
              <span>Schools: <strong>{report.schools.created} created</strong>, {report.schools.updated} updated</span>
              <span>Resources: <strong>{report.resources.created} created</strong>, {report.resources.updated} updated</span>
              <span>Quizzes: <strong>{report.quizzes.created} created</strong>, {report.quizzes.updated} updated</span>
              <span>Alumni: <strong>{report.alumni.created} created</strong>, {report.alumni.updated} updated</span>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
