/* ==========================================================================
   Typed Firestore CRUD Helpers for jnvtimes.in (/lib/firestore.ts)
   - Uses Firebase v10+/v11 modular SDK from /lib/firebase.ts
   - Every read includes try/catch fallback to /lib/seedData.ts so pages
     never crash if Firestore is empty, offline, or unconfigured.
   - 100% Spark-plan compatible (direct HTTPS URLs, no Firebase Storage).
   ========================================================================== */

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  increment
} from 'firebase/firestore';
import { db, isFirebaseReady } from './firebase';
import {
  sampleAlumni,
  sampleQuizzes,
  sampleResources,
  sampleSchools,
  type SeedAlumni,
  type SeedNotice,
  type SeedQuiz,
  type SeedResource,
  type SeedSchool
} from './seedData';
import { STARTER_NOTICES } from '../data/starter-notices';

export const STARTER_NOTICE_DOCS: SeedNotice[] = STARTER_NOTICES.map((n, idx) => ({
  slug: n.slug,
  title: n.titleEn,
  titleHi: n.titleHi,
  category: n.category,
  categoryHi: n.categoryHi,
  priority: n.isPinned ? 'Verified' : 'New',
  summary: n.summaryEn,
  summaryHi: n.summaryHi,
  content: n.contentEn,
  contentHi: n.contentHi,
  pdfUrl: n.officialUrl,
  publishedAt: new Date(Date.UTC(2026, 11, 30 - idx, 4, 30, 0)).toISOString(),
  isPinned: n.isPinned
}));

export type NoticeDoc = SeedNotice & { id: string };
export type SchoolDoc = SeedSchool & { id: string };
export type ResourceDoc = SeedResource & { id: string };
export type QuizDoc = SeedQuiz & { id: string };
export type AlumniDoc = SeedAlumni & { id: string };

export interface SubmissionDoc {
  id: string;
  name: string;
  role: 'Student' | 'Alumni' | 'Teacher' | 'Parent / Aspirant';
  schoolName: string;
  title: string;
  message: string;
  type?: 'campus' | 'alumni';
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

const FALLBACK_SUBMISSIONS: SubmissionDoc[] = [
  {
    id: 'sub-sample-1',
    name: 'Priyanshu Verma',
    role: 'Alumni',
    schoolName: 'JNV Lucknow',
    title: 'Batch 2019 Mentorship Weekend',
    message: 'Free online JEE/NEET/CUET doubt-clearing session this Sunday 6 PM IST for Class XI–XII students.',
    type: 'campus',
    status: 'approved',
    createdAt: '2026-12-27T11:15:00+05:30'
  },
  {
    id: 'sub-sample-2',
    name: 'Meera Nair',
    role: 'Student',
    schoolName: 'JNV Ernakulam',
    title: 'Inter-House Science Exhibition Highlights',
    message: 'Nilgiri and Aravali houses unveiled solar rainwater monitoring prototypes inside our ATL lab.',
    type: 'campus',
    status: 'approved',
    createdAt: '2026-12-24T16:40:00+05:30'
  }
];

function slugify(str: string): string {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/* ---------- 1. Notices ---------- */
export async function fetchNotices(): Promise<NoticeDoc[]> {
  const fallbackList = STARTER_NOTICE_DOCS.map((n) => ({ id: n.slug, ...n }));
  if (!isFirebaseReady || !db) {
    return fallbackList;
  }
  try {
    const snap = await getDocs(query(collection(db, 'notices'), orderBy('publishedAt', 'desc')));
    if (snap.empty) return fallbackList;
    const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as SeedNotice) }));
    return rows.sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));
  } catch {
    return fallbackList;
  }
}

export async function fetchNoticeBySlug(slug: string): Promise<NoticeDoc | null> {
  const fallback = STARTER_NOTICE_DOCS.find((n) => n.slug === slug);
  if (!isFirebaseReady || !db) {
    return fallback ? { id: fallback.slug, ...fallback } : null;
  }
  try {
    const snap = await getDoc(doc(db, 'notices', slug));
    if (snap.exists()) return { id: snap.id, ...(snap.data() as SeedNotice) };
    return fallback ? { id: fallback.slug, ...fallback } : null;
  } catch {
    return fallback ? { id: fallback.slug, ...fallback } : null;
  }
}

export async function saveNotice(notice: SeedNotice): Promise<NoticeDoc> {
  if (!db) throw new Error('Firestore not initialized');
  const slug = notice.slug ? slugify(notice.slug) : slugify(notice.title);
  const payload: SeedNotice = { ...notice, slug };
  await setDoc(doc(db, 'notices', slug), payload, { merge: true });
  return { id: slug, ...payload };
}

export async function removeNotice(id: string): Promise<void> {
  if (!db) throw new Error('Firestore not initialized');
  await deleteDoc(doc(db, 'notices', id));
}

/* ---------- 2. Schools ---------- */
export async function fetchSchools(): Promise<SchoolDoc[]> {
  if (!isFirebaseReady || !db) {
    return sampleSchools.map((s) => ({ id: s.slug, ...s }));
  }
  try {
    const snap = await getDocs(collection(db, 'schools'));
    if (snap.empty) return sampleSchools.map((s) => ({ id: s.slug, ...s }));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as SeedSchool) }))
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    return sampleSchools.map((s) => ({ id: s.slug, ...s }));
  }
}

export async function fetchSchoolBySlug(slug: string): Promise<SchoolDoc | null> {
  const fallback = sampleSchools.find((s) => s.slug === slug);
  if (!isFirebaseReady || !db) {
    return fallback ? { id: fallback.slug, ...fallback } : null;
  }
  try {
    const snap = await getDoc(doc(db, 'schools', slug));
    if (snap.exists()) return { id: snap.id, ...(snap.data() as SeedSchool) };
    return fallback ? { id: fallback.slug, ...fallback } : null;
  } catch {
    return fallback ? { id: fallback.slug, ...fallback } : null;
  }
}

export async function saveSchool(school: SeedSchool): Promise<SchoolDoc> {
  if (!db) throw new Error('Firestore not initialized');
  const slug = school.slug ? slugify(school.slug) : slugify(school.name);
  const payload: SeedSchool = { ...school, slug };
  await setDoc(doc(db, 'schools', slug), payload, { merge: true });
  return { id: slug, ...payload };
}

export async function removeSchool(id: string): Promise<void> {
  if (!db) throw new Error('Firestore not initialized');
  await deleteDoc(doc(db, 'schools', id));
}

/* ---------- 3. Resources ---------- */
export async function fetchResources(): Promise<ResourceDoc[]> {
  if (!isFirebaseReady || !db) {
    return sampleResources.map((r) => ({ id: r.slug, ...r }));
  }
  try {
    const snap = await getDocs(collection(db, 'resources'));
    if (snap.empty) return sampleResources.map((r) => ({ id: r.slug, ...r }));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as SeedResource) }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch {
    return sampleResources.map((r) => ({ id: r.slug, ...r }));
  }
}

export async function saveResource(resource: SeedResource): Promise<ResourceDoc> {
  if (!db) throw new Error('Firestore not initialized');
  const slug = resource.slug ? slugify(resource.slug) : slugify(resource.title);
  const payload: SeedResource = { ...resource, slug };
  await setDoc(doc(db, 'resources', slug), payload, { merge: true });
  return { id: slug, ...payload };
}

export async function removeResource(id: string): Promise<void> {
  if (!db) throw new Error('Firestore not initialized');
  await deleteDoc(doc(db, 'resources', id));
}

export async function trackResourceDownload(id: string): Promise<void> {
  if (!db) return;
  try {
    await updateDoc(doc(db, 'resources', id), { downloadsCount: increment(1) });
  } catch {
    // Non-blocking when unauthenticated under strict firestore.rules
  }
}

/* ---------- 4. Quizzes ---------- */
export async function fetchQuizzes(): Promise<QuizDoc[]> {
  if (!isFirebaseReady || !db) {
    return sampleQuizzes.map((q) => ({ id: q.slug, ...q }));
  }
  try {
    const snap = await getDocs(collection(db, 'quizzes'));
    if (snap.empty) return sampleQuizzes.map((q) => ({ id: q.slug, ...q }));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as SeedQuiz) }));
  } catch {
    return sampleQuizzes.map((q) => ({ id: q.slug, ...q }));
  }
}

export async function saveQuiz(quiz: SeedQuiz): Promise<QuizDoc> {
  if (!db) throw new Error('Firestore not initialized');
  const slug = quiz.slug ? slugify(quiz.slug) : slugify(quiz.question.slice(0, 48));
  const payload: SeedQuiz = { ...quiz, slug };
  await setDoc(doc(db, 'quizzes', slug), payload, { merge: true });
  return { id: slug, ...payload };
}

export async function removeQuiz(id: string): Promise<void> {
  if (!db) throw new Error('Firestore not initialized');
  await deleteDoc(doc(db, 'quizzes', id));
}

/* ---------- 5. Alumni ---------- */
export async function fetchAlumni(): Promise<AlumniDoc[]> {
  if (!isFirebaseReady || !db) {
    return sampleAlumni.map((a) => ({ id: a.slug, ...a }));
  }
  try {
    const snap = await getDocs(collection(db, 'alumni'));
    if (snap.empty) return sampleAlumni.map((a) => ({ id: a.slug, ...a }));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as SeedAlumni) }));
  } catch {
    return sampleAlumni.map((a) => ({ id: a.slug, ...a }));
  }
}

export async function saveAlumni(alumni: SeedAlumni): Promise<AlumniDoc> {
  if (!db) throw new Error('Firestore not initialized');
  const slug = alumni.slug ? slugify(alumni.slug) : slugify(`${alumni.name}-${alumni.batchYear}`);
  const payload: SeedAlumni = { ...alumni, slug };
  await setDoc(doc(db, 'alumni', slug), payload, { merge: true });
  return { id: slug, ...payload };
}

export async function removeAlumni(id: string): Promise<void> {
  if (!db) throw new Error('Firestore not initialized');
  await deleteDoc(doc(db, 'alumni', id));
}

/* ---------- 6. Submissions ---------- */
export async function fetchSubmissions(): Promise<SubmissionDoc[]> {
  if (!isFirebaseReady || !db) {
    return FALLBACK_SUBMISSIONS;
  }
  try {
    const snap = await getDocs(query(collection(db, 'submissions'), orderBy('createdAt', 'desc')));
    if (snap.empty) return FALLBACK_SUBMISSIONS;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SubmissionDoc, 'id'>) }));
  } catch {
    return FALLBACK_SUBMISSIONS;
  }
}

export async function submitEntry(input: {
  name: string;
  role: SubmissionDoc['role'];
  schoolName: string;
  title: string;
  message: string;
  type?: 'campus' | 'alumni';
}): Promise<SubmissionDoc> {
  const payload = {
    name: input.name.trim(),
    role: input.role,
    schoolName: input.schoolName.trim(),
    title: input.title.trim(),
    message: input.message.trim(),
    type: (input.type === 'alumni' ? 'alumni' : 'campus') as 'campus' | 'alumni',
    status: 'pending' as const,
    createdAt: new Date().toISOString()
  };
  if (!db) {
    return { id: `local-${Date.now().toString(36)}`, ...payload };
  }
  const ref = await addDoc(collection(db, 'submissions'), payload);
  return { id: ref.id, ...payload };
}

export async function setSubmissionStatus(
  id: string,
  status: 'approved' | 'rejected'
): Promise<void> {
  if (!db) throw new Error('Firestore not initialized');
  await updateDoc(doc(db, 'submissions', id), { status });
}

export async function removeSubmission(id: string): Promise<void> {
  if (!db) throw new Error('Firestore not initialized');
  await deleteDoc(doc(db, 'submissions', id));
}
