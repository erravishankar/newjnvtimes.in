'use server';

import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';
import { MENTORSHIP_TOPICS } from './actions';

export type MentorshipRequestResult =
  | { ok: true; requestId: string; status: 'pending' }
  | {
      ok: false;
      reason:
        | 'unauthorized'
        | 'admin_sdk_unconfigured'
        | 'invalid_alumni'
        | 'self_mentorship_not_allowed'
        | 'invalid_topic'
        | 'invalid_message'
        | 'alumni_not_available';
      httpStatus: 400 | 401 | 404 | 503;
    };

export async function requestMentorshipAction(input: {
  alumniUserId: string;
  topic: string;
  message: string;
}): Promise<MentorshipRequestResult> {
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

  let studentUid = '';
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    studentUid = decoded.uid;
  } catch {
    return { ok: false, reason: 'unauthorized', httpStatus: 401 };
  }

  const alumniUserId = (input.alumniUserId || '').trim();
  if (!alumniUserId || !/^[a-zA-Z0-9_-]{3,128}$/.test(alumniUserId)) {
    return { ok: false, reason: 'invalid_alumni', httpStatus: 400 };
  }
  if (alumniUserId === studentUid) {
    return { ok: false, reason: 'self_mentorship_not_allowed', httpStatus: 400 };
  }

  const topic = (input.topic || '').trim();
  if (!(MENTORSHIP_TOPICS as readonly string[]).includes(topic)) {
    return { ok: false, reason: 'invalid_topic', httpStatus: 400 };
  }

  const message = (input.message || '').trim();
  if (message.length < 10 || message.length > 400) {
    return { ok: false, reason: 'invalid_message', httpStatus: 400 };
  }

  const alumniSnap = await db.collection('alumniProfiles').doc(alumniUserId).get();
  if (!alumniSnap.exists) {
    return { ok: false, reason: 'alumni_not_available', httpStatus: 404 };
  }
  const ad = alumniSnap.data() || {};
  if (ad.status !== 'approved' || ad.mentorshipAvailable !== true) {
    return { ok: false, reason: 'alumni_not_available', httpStatus: 404 };
  }

  const requestId = `mr_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
  const nowIso = new Date().toISOString();

  await db.collection('mentorshipRequests').doc(requestId).set({
    id: requestId,
    studentUserId: studentUid,
    alumniUserId,
    alumniName: String(ad.fullName || 'Alumnus'),
    topic,
    message,
    status: 'pending',
    createdAt: nowIso,
    updatedAt: nowIso
  });

  revalidatePath('/admin/mentorship');
  revalidatePath('/alumni');

  return { ok: true, requestId, status: 'pending' };
}
