import { doc, getDoc, setDoc, type Firestore } from 'firebase/firestore';
import { sampleAlumni, sampleNotices, sampleQuizzes, sampleResources, sampleSchools } from './seedData';

export interface CollectionImportResult {
  created: number;
  updated: number;
}

export interface SeedImportReport {
  notices: CollectionImportResult;
  schools: CollectionImportResult;
  resources: CollectionImportResult;
  quizzes: CollectionImportResult;
  alumni: CollectionImportResult;
}

export async function importCollectionBySlug<T extends { slug: string }>(
  db: Firestore,
  collectionName: string,
  items: T[]
): Promise<CollectionImportResult> {
  let created = 0;
  let updated = 0;

  for (const item of items) {
    const ref = doc(db, collectionName, item.slug);
    const existing = await getDoc(ref);
    await setDoc(ref, item, { merge: true });
    if (existing.exists()) updated++;
    else created++;
  }

  return { created, updated };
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
