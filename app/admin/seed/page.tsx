'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { auth, db, isFirebaseReady } from '../../../lib/firebase';
import { sampleAlumni, sampleNotices, sampleQuizzes, sampleResources, sampleSchools } from '../../../lib/seedData';
import {
  importCollectionBySlug,
  populateSampleData,
  syncRegionSchoolsBatched,
  type CollectionImportResult,
  type RegionBatchProgress,
  type SeedImportReport
} from '../../../lib/firebaseImport';
import { STARTER_NOTICE_DOCS } from '../../../lib/firestore';
import {
  getDirectoryRegionSummaries,
  getDirectorySchoolsByRegion,
  type NvsRegion
} from '../../../lib/jnvDirectory';

const SYNC_STORAGE_KEY = 'jnvtimes-region-sync-v1';
const REGION_SUMMARIES = getDirectoryRegionSummaries();

type SyncMap = Partial<Record<NvsRegion, string[]>>;

function readSyncMap(): SyncMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(SYNC_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SyncMap) : {};
  } catch {
    return {};
  }
}

function writeSyncMap(next: SyncMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export default function AdminSeedPage() {
  const [loading, setLoading] = useState(false);
  const [starterLoading, setStarterLoading] = useState(false);
  const [starterResult, setStarterResult] = useState<CollectionImportResult | null>(null);
  const [error, setError] = useState('');
  const [report, setReport] = useState<SeedImportReport | null>(null);

  // Region batched sync state
  const [selectedRegion, setSelectedRegion] = useState<NvsRegion>('Bhopal');
  const [batchSize, setBatchSize] = useState<25 | 50>(25);
  const [syncMap, setSyncMap] = useState<SyncMap>({});
  const [regionSyncing, setRegionSyncing] = useState(false);
  const [regionProgress, setRegionProgress] = useState<RegionBatchProgress | null>(null);
  const [regionError, setRegionError] = useState('');
  const [regionMessage, setRegionMessage] = useState('');
  const pauseRef = useRef(false);

  useEffect(() => {
    setSyncMap(readSyncMap());
  }, []);

  const regionSchools = getDirectorySchoolsByRegion(selectedRegion);
  const alreadySynced = syncMap[selectedRegion] ?? [];
  const pctDone = regionSchools.length
    ? Math.round((Math.min(alreadySynced.length, regionSchools.length) / regionSchools.length) * 100)
    : 0;

  const handleSeedStarterNotices = async () => {
    setStarterLoading(true);
    setError('');
    setStarterResult(null);
    try {
      if (!isFirebaseReady || !db || !auth) {
        setError('Firebase is not initialized. Check your .env.local keys.');
        return;
      }
      if (!auth.currentUser) {
        setError('Please sign in at /admin/login first before seeding starter notices.');
        return;
      }
      const res = await importCollectionBySlug(db, 'notices', STARTER_NOTICE_DOCS);
      setStarterResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to seed starter notices.');
    } finally {
      setStarterLoading(false);
    }
  };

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

  const handleRegionSync = async () => {
    setRegionError('');
    setRegionMessage('');

    if (!isFirebaseReady || !db || !auth) {
      setRegionError('Firebase is not initialized. Check your .env.local keys.');
      return;
    }
    if (!auth.currentUser) {
      setRegionError('Please sign in at /admin/login first before syncing region records.');
      return;
    }

    pauseRef.current = false;
    setRegionSyncing(true);
    let currentList = [...(syncMap[selectedRegion] ?? [])];

    try {
      const outcome = await syncRegionSchoolsBatched(db, selectedRegion, regionSchools, {
        batchSize,
        alreadySyncedSlugs: currentList,
        shouldPause: () => pauseRef.current,
        onProgress: (prog, newlySynced) => {
          setRegionProgress(prog);
          if (newlySynced.length) {
            currentList = Array.from(new Set([...currentList, ...newlySynced]));
            const nextMap: SyncMap = { ...readSyncMap(), [selectedRegion]: currentList };
            writeSyncMap(nextMap);
            setSyncMap(nextMap);
          }
        }
      });

      if (outcome.paused) {
        setRegionMessage(
          `Paused safely at ${outcome.syncedTotal} / ${regionSchools.length} schools in ${selectedRegion} RO. Click Resume anytime.`
        );
      } else {
        setRegionMessage(
          `Completed syncing all ${outcome.syncedTotal} / ${regionSchools.length} schools in ${selectedRegion} RO to Firestore.`
        );
      }
    } catch (err) {
      setRegionError(
        err instanceof Error
          ? `${err.message} (Progress saved — click Resume after resolving.)`
          : 'Region sync interrupted. Progress saved locally.'
      );
    } finally {
      setRegionSyncing(false);
    }
  };

  const handlePauseSync = () => {
    pauseRef.current = true;
  };

  const handleResetRegionProgress = () => {
    const nextMap: SyncMap = { ...syncMap };
    delete nextMap[selectedRegion];
    writeSyncMap(nextMap);
    setSyncMap(nextMap);
    setRegionProgress(null);
    setRegionMessage(`Cleared saved sync progress for ${selectedRegion} RO.`);
  };

  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 840, display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Panel 1: Starter Sample Data */}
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
              disabled={loading || starterLoading || regionSyncing}
              onClick={handleSeedStarterNotices}
            >
              {starterLoading ? 'Seeding Starter Notices…' : 'Seed Starter Notices (5 Bilingual)'}
            </button>
            <button
              type="button"
              className="btn btn-amber"
              disabled={loading || starterLoading || regionSyncing}
              onClick={handleSeed}
            >
              {loading ? 'Populating Firestore…' : 'Populate Sample Data'}
            </button>
            <Link href="/admin" className="btn btn-ghost">
              ← Back to Admin
            </Link>
          </div>

          {starterResult ? (
            <div className="eligibility-result eligible" aria-live="polite">
              <strong>Starter Notices Synced (Spark-Plan Safe)</strong>
              <span>
                <strong>{starterResult.created} created</strong>, {starterResult.skipped} existing slugs skipped.
              </span>
            </div>
          ) : null}

          {error ? (
            <div className="eligibility-result ineligible" role="alert">
              <strong>Seed Error</strong>
              <span>{error}</span>
            </div>
          ) : null}

          {report ? (
            <div className="eligibility-result eligible" aria-live="polite">
              <strong>Sample Data Imported Successfully (Duplicates Skipped)</strong>
              <span>Notices: <strong>{report.notices.created} created</strong>, {report.notices.skipped} skipped</span>
              <span>Schools: <strong>{report.schools.created} created</strong>, {report.schools.skipped} skipped</span>
              <span>Resources: <strong>{report.resources.created} created</strong>, {report.resources.skipped} skipped</span>
              <span>Quizzes: <strong>{report.quizzes.created} created</strong>, {report.quizzes.skipped} skipped</span>
              <span>Alumni: <strong>{report.alumni.created} created</strong>, {report.alumni.skipped} skipped</span>
            </div>
          ) : null}
        </section>

        {/* Panel 2: Batched Region Sync (Spark-Plan Safe) */}
        <section className="panel-card glass" style={{ padding: 28 }}>
          <span className="badge badge-new" style={{ width: 'fit-content' }}>
            Spark-Plan Safe · Batched 25–50 Docs
          </span>
          <h2 className="panel-title" style={{ fontSize: '1.45rem' }}>
            Sync Selected Region to Firestore
          </h2>
          <p className="panel-desc">
            Public <code>/directory</code> reads all 650 JNVs statically from{' '}
            <code>data/jnv-schools.json</code> (0 Firestore reads). Only run this when you explicitly
            want a specific NVS region mirrored into Firestore <code>schools</code> in small,
            resumable chunks.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 12
            }}
          >
            <div className="field">
              <label htmlFor="seed-region" className="field-label">NVS Region</label>
              <select
                id="seed-region"
                className="control-select"
                value={selectedRegion}
                disabled={regionSyncing}
                onChange={(e) => {
                  setSelectedRegion(e.target.value as NvsRegion);
                  setRegionProgress(null);
                  setRegionError('');
                  setRegionMessage('');
                }}
              >
                {REGION_SUMMARIES.map((r) => (
                  <option key={r.region} value={r.region}>
                    {r.region} RO ({r.count} schools)
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="seed-batch" className="field-label">Batch Size</label>
              <select
                id="seed-batch"
                className="control-select"
                value={batchSize}
                disabled={regionSyncing}
                onChange={(e) => setBatchSize(Number(e.target.value) === 50 ? 50 : 25)}
              >
                <option value={25}>25 docs / batch (Safest)</option>
                <option value={50}>50 docs / batch (Faster)</option>
              </select>
            </div>
          </div>

          {/* Progress Bar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.84rem',
                color: 'var(--text-secondary)'
              }}
            >
              <span>
                {selectedRegion} RO: <strong>{Math.min(alreadySynced.length, regionSchools.length)}</strong> /{' '}
                <strong>{regionSchools.length}</strong> synced
                {regionProgress
                  ? ` · Batch ${regionProgress.currentBatch}/${regionProgress.totalBatches}`
                  : ''}
              </span>
              <strong>{pctDone}%</strong>
            </div>
            <div
              role="progressbar"
              aria-valuenow={pctDone}
              aria-valuemin={0}
              aria-valuemax={100}
              style={{
                width: '100%',
                height: 10,
                borderRadius: 999,
                background: 'var(--bg-input)',
                border: '1px solid var(--border-subtle)',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  width: `${pctDone}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--cyan), var(--amber))',
                  transition: 'width 240ms ease'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {!regionSyncing ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={loading || alreadySynced.length >= regionSchools.length}
                onClick={handleRegionSync}
              >
                {alreadySynced.length >= regionSchools.length
                  ? `${selectedRegion} Fully Synced`
                  : alreadySynced.length > 0
                    ? `Resume ${selectedRegion} Sync`
                    : 'Sync Selected Region to Firestore'}
              </button>
            ) : (
              <button type="button" className="btn btn-amber" onClick={handlePauseSync}>
                Pause After Current Batch
              </button>
            )}

            {alreadySynced.length > 0 && !regionSyncing ? (
              <button type="button" className="btn btn-ghost" onClick={handleResetRegionProgress}>
                Reset Saved Progress
              </button>
            ) : null}
          </div>

          {regionError ? (
            <div className="eligibility-result ineligible" role="alert">
              <strong>Region Sync Error</strong>
              <span>{regionError}</span>
            </div>
          ) : null}

          {regionMessage ? (
            <div className="eligibility-result eligible" aria-live="polite">
              <span>{regionMessage}</span>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
