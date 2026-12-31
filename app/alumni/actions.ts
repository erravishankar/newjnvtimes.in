'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';

export const MENTORSHIP_TOPICS = [
  'JNVST',
  'JEE/NEET',
  'SSC/Railways',
  'UPSC',
  'Career/Coding'
] as const;

export type MentorshipTopic = (typeof MENTORSHIP_TOPICS)[number];

export interface AlumniRegistrationInput {
  fullName: string;
  jnvName: string;
  passoutYear: number;
  currentRole: string;
  organization?: string;
  city: string;
  mentorshipAvailable: boolean;
  mentorshipTopics: string[];
  linkedinUrl?: string;
  shortBio: string;
}

export type AlumniRegistrationResult =
  | { ok: true; profileId: string; status: 'pending' }
  | {
      ok: false;
      reason:
        | 'unauthorized'
        | 'admin_sdk_unconfigured'
        | 'invalid_full_name'
        | 'invalid_jnv_name'
        | 'invalid_passout_year'
        | 'invalid_current_role'
        | 'invalid_city'
        | 'invalid_linkedin_url'
        | 'invalid_bio';
      httpStatus: 400 | 401 | 503;
    };

function sanitizeHttpsUrl(raw?: string): { ok: true; value: string } | { ok: false } {
  const trimmed = (raw || '').trim();
  if (!trimmed) return { ok: true, value: '' };
  if (!trimmed.startsWith('https://')) return { ok: false };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return { ok: false };
    return { ok: true, value: parsed.toString().slice(0, 200) };
  } catch {
    return { ok: false };
  }
}

export async function submitAlumniProfileAction(
  input: AlumniRegistrationInput
): Promise<AlumniRegistrationResult> {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    return { ok: false, reason: 'unauthorized', httpStatus: 401 };
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return { ok: false, reason: 'admin_sdk_unconfigured', httpStatus: 503 };
  }

  let uid = '';
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    uid = decoded.uid;
  } catch {
    return { ok: false, reason: 'unauthorized', httpStatus: 401 };
  }

  const fullName = (input.fullName || '').trim().slice(0, 80);
  if (fullName.length < 2) {
    return { ok: false, reason: 'invalid_full_name', httpStatus: 400 };
  }

  const jnvName = (input.jnvName || '').trim().slice(0, 120);
  if (jnvName.length < 2) {
    return { ok: false, reason: 'invalid_jnv_name', httpStatus: 400 };
  }

  const maxYear = new Date().getUTCFullYear() + 1;
  const passoutYear = Number(input.passoutYear);
  if (!Number.isInteger(passoutYear) || passoutYear < 1986 || passoutYear > maxYear) {
    return { ok: false, reason: 'invalid_passout_year', httpStatus: 400 };
  }

  const currentRole = (input.currentRole || '').trim().slice(0, 80);
  if (currentRole.length < 2) {
    return { ok: false, reason: 'invalid_current_role', httpStatus: 400 };
  }

  const organization = (input.organization || '').trim().slice(0, 100);
  const city = (input.city || '').trim().slice(0, 80);
  if (city.length < 2) {
    return { ok: false, reason: 'invalid_city', httpStatus: 400 };
  }

  const urlCheck = sanitizeHttpsUrl(input.linkedinUrl);
  if (!urlCheck.ok) {
    return { ok: false, reason: 'invalid_linkedin_url', httpStatus: 400 };
  }

  const shortBio = (input.shortBio || '').trim();
  if (shortBio.length < 10 || shortBio.length > 300) {
    return { ok: false, reason: 'invalid_bio', httpStatus: 400 };
  }

  const allowedTopics = new Set<string>(MENTORSHIP_TOPICS);
  const mentorshipTopics = Array.isArray(input.mentorshipTopics)
    ? Array.from(new Set(input.mentorshipTopics.map((t) => String(t).trim()).filter((t) => allowedTopics.has(t))))
    : [];

  const profileRef = db.collection('alumniProfiles').doc(uid);
  const existing = await profileRef.get();
  const nowIso = new Date().toISOString();
  const createdAt =
    existing.exists && typeof existing.data()?.createdAt === 'string'
      ? String(existing.data()!.createdAt)
      : nowIso;

  await profileRef.set(
    {
      userId: uid,
      fullName,
      jnvName,
      passoutYear,
      currentRole,
      organization,
      city,
      mentorshipAvailable: Boolean(input.mentorshipAvailable),
      mentorshipTopics,
      linkedinUrl: urlCheck.value,
      shortBio,
      status: 'pending',
      createdAt,
      updatedAt: nowIso
    },
    { merge: true }
  );

  revalidatePath('/alumni');
  revalidatePath('/admin/alumni');

  return { ok: true, profileId: uid, status: 'pending' };
}
