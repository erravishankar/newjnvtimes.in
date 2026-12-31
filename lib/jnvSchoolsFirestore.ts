/* ==========================================================================
   Optional Read-Only Firestore Fallback for `jnvSchools` (/lib/jnvSchoolsFirestore.ts)
   - Separated from /data/jnv-schools.ts so static client components stay ultra-lean
     with ZERO Firebase SDK bytes bundled.
   - Spark ($0/month) safe: bounded single-doc lookup, never called in loops or listeners.
   ========================================================================== */

import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db, isFirebaseReady } from './firebase';
import type { JnvSchoolDoc } from '../data/jnv-schools';

export async function fetchOptionalJnvSchoolOverride(
  slug: string
): Promise<Partial<JnvSchoolDoc> | null> {
  if (!isFirebaseReady || !db) return null;
  try {
    const q = query(collection(db, 'jnvSchools'), where('slug', '==', slug), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return snap.docs[0].data() as Partial<JnvSchoolDoc>;
  } catch {
    return null;
  }
}
