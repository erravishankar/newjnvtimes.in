import { doc, getDoc, writeBatch, type Firestore } from 'firebase/firestore';
import { sampleAlumni, sampleNotices, sampleQuizzes, sampleResources, sampleSchools } from './seedData';
import type { JnvDirectoryEntry } from './jnvDirectory';

export interface CollectionImportResult {
  created: number;
  skipped: number;
}

export interface SeedImportReport {
  notices: CollectionImportResult;
  schools: CollectionImportResult;
  resources: CollectionImportResult;
  quizzes: CollectionImportResult;
  alumni: CollectionImportResult;
}

export interface RegionBatchProgress {
  region: string;
  total: number;
  completed: number;
  currentBatch: number;
  totalBatches: number;
  lastSyncedSlug: string;
  paused: boolean;
}

/**
 * Idempotent Spark-plan-safe batch import:
 * checks existing doc IDs (`slug`) and skips duplicates so re-running never
 * consumes redundant Firestore writes.
 */
export async function importCollectionBySlug<T extends { slug: string }>(
  db: Firestore,
  collectionName: string,
  items: T[]
): Promise<CollectionImportResult> {
  const toCreate: T[] = [];
  let skipped = 0;

  for (const item of items) {
    const ref = doc(db, collectionName, item.slug);
    const existing = await getDoc(ref);
    if (existing.exists()) skipped++;
    else toCreate.push(item);
  }

  for (let i = 0; i < toCreate.length; i += 25) {
    const chunk = toCreate.slice(i, i + 25);
    const batch = writeBatch(db);
    for (const item of chunk) {
      batch.set(doc(db, collectionName, item.slug), item);
    }
    await batch.commit();
  }

  return { created: toCreate.length, skipped };
}

export async function populateSampleData(db: Firestore): Promise<SeedImportReport> {
  const [notices, schools, resources, quizzes, alumni] = await Promise.all([
    importCollectionBySlug(db, 'notices', sampleNotices),
    importCollectionBySlug(db, 'schools', sampleSchools),
    importCollectionBySlug(db, 'resources', sampleResources),
    importCollectionBySlug(db, 'quizzes', sampleQuizzes),
    importCollectionBySlug(db, 'alumni', sampleAlumni)
  ]);

  return { notices, schools, resources, quizzes, alumni };
}

/**
 * Spark-plan-safe chunked Firestore sync for a single NVS region.
 * - Uses `writeBatch` capped at 25–50 docs (far below 500-op Firestore limit).
 * - Skips slugs already in `alreadySyncedSlugs` for resume support.
 * - Throttles 350ms between batches so quota spikes never occur.
 */
export async function syncRegionSchoolsBatched(
  db: Firestore,
  region: string,
  schools: JnvDirectoryEntry[],
  options: {
    batchSize: 25 | 50;
    alreadySyncedSlugs: string[];
    shouldPause: () => boolean;
    onProgress: (progress: RegionBatchProgress, newlySyncedSlugs: string[]) => void;
    throttleMs?: number;
  }
): Promise<{ syncedTotal: number; paused: boolean }> {
  const doneSet = new Set(options.alreadySyncedSlugs);
  const pending = schools.filter((s) => !doneSet.has(s.slug));
  const total = schools.length;
  const totalBatches = Math.max(1, Math.ceil(total / options.batchSize));
  let completed = total - pending.length;

  for (let i = 0; i < pending.length; i += options.batchSize) {
    if (options.shouldPause()) {
      const currentBatch = Math.min(totalBatches, Math.ceil(completed / options.batchSize));
      options.onProgress(
        {
          region,
          total,
          completed,
          currentBatch,
          totalBatches,
          lastSyncedSlug: options.alreadySyncedSlugs[options.alreadySyncedSlugs.length - 1] || '',
          paused: true
        },
        []
      );
      return { syncedTotal: completed, paused: true };
    }

    const chunk = pending.slice(i, i + options.batchSize);
    const batch = writeBatch(db);
    const chunkSlugs: string[] = [];

    for (const s of chunk) {
      const ref = doc(db, 'schools', s.slug);
      batch.set(
        ref,
        {
          slug: s.slug,
          name: s.nameEn,
          nameEn: s.nameEn,
          nameHi: s.nameHi,
          district: s.district,
          state: s.state,
          region: s.region,
          establishedYear: s.establishedYear,
          stream: s.stream,
          status: s.status,
          website: s.officialWebsite ?? s.sourceUrl,
          sourceUrl: s.sourceUrl,
          officialWebsite: s.officialWebsite,
          lastVerified: s.lastVerified,
          summary: `${s.nameEn} is a residential Jawahar Navodaya Vidyalaya in ${s.district}, ${s.state} under ${s.region} RO.`,
          highlights: [],
          imageUrl: ''
        },
        { merge: true }
      );
      chunkSlugs.push(s.slug);
    }

    await batch.commit();
    completed += chunk.length;
    const currentBatch = Math.min(totalBatches, Math.ceil(completed / options.batchSize));

    options.onProgress(
      {
        region,
        total,
        completed,
        currentBatch,
        totalBatches,
        lastSyncedSlug: chunkSlugs[chunkSlugs.length - 1] || '',
        paused: false
      },
      chunkSlugs
    );

    if (i + options.batchSize < pending.length) {
      await new Promise((resolve) => setTimeout(resolve, options.throttleMs ?? 350));
    }
  }

  return { syncedTotal: completed, paused: false };
}
