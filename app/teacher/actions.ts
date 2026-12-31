'use server';

import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';
import {
  TEACHER_EXAM_CATEGORIES,
  TEACHER_RESOURCE_TYPES,
  type TeacherExamCategory,
  type TeacherResourceType
} from '../../data/teacherResources';

export interface TeacherResourceInput {
  title: string;
  subject: string;
  examCategory: string;
  resourceType: string;
  resourceUrl: string;
  teacherName: string;
  schoolOrAffiliation?: string;
  description: string;
}

export type TeacherResourceResult =
  | { ok: true; resourceId: string; status: 'pending' }
  | {
      ok: false;
      reason:
        | 'unauthorized'
        | 'admin_sdk_unconfigured'
        | 'invalid_title'
        | 'invalid_subject'
        | 'invalid_exam_category'
        | 'invalid_resource_type'
        | 'invalid_resource_url'
        | 'invalid_teacher_name'
        | 'invalid_description';
      httpStatus: 400 | 401 | 503;
    };

function validateHttpsUrl(raw: string): { ok: true; value: string } | { ok: false } {
  const trimmed = (raw || '').trim();
  if (!trimmed.startsWith('https://')) return { ok: false };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return { ok: false };
    return { ok: true, value: parsed.toString().slice(0, 300) };
  } catch {
    return { ok: false };
  }
}

export async function submitTeacherResourceAction(
  input: TeacherResourceInput
): Promise<TeacherResourceResult> {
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

  const title = (input.title || '').trim();
  if (title.length < 3 || title.length > 120) {
    return { ok: false, reason: 'invalid_title', httpStatus: 400 };
  }

  const subject = (input.subject || '').trim().slice(0, 60);
  if (subject.length < 2) {
    return { ok: false, reason: 'invalid_subject', httpStatus: 400 };
  }

  const examCategory = (input.examCategory || '').trim() as TeacherExamCategory;
  if (!(TEACHER_EXAM_CATEGORIES as readonly string[]).includes(examCategory)) {
    return { ok: false, reason: 'invalid_exam_category', httpStatus: 400 };
  }

  const resourceType = (input.resourceType || '').trim() as TeacherResourceType;
  if (!(TEACHER_RESOURCE_TYPES as readonly string[]).includes(resourceType)) {
    return { ok: false, reason: 'invalid_resource_type', httpStatus: 400 };
  }

  const urlCheck = validateHttpsUrl(input.resourceUrl);
  if (!urlCheck.ok) {
    return { ok: false, reason: 'invalid_resource_url', httpStatus: 400 };
  }

  const teacherName = (input.teacherName || '').trim().slice(0, 80);
  if (teacherName.length < 2) {
    return { ok: false, reason: 'invalid_teacher_name', httpStatus: 400 };
  }

  const schoolOrAffiliation = (input.schoolOrAffiliation || '').trim().slice(0, 120);
  const description = (input.description || '').trim();
  if (description.length < 10 || description.length > 400) {
    return { ok: false, reason: 'invalid_description', httpStatus: 400 };
  }

  const docId = `tr_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
  const nowIso = new Date().toISOString();

  await db.collection('teacherResources').doc(docId).set({
    authorUserId: uid,
    title,
    subject,
    examCategory,
    resourceType,
    resourceUrl: urlCheck.value,
    teacherName,
    schoolOrAffiliation,
    description,
    status: 'pending',
    createdAt: nowIso,
    updatedAt: nowIso
  });

  revalidatePath('/teacher');
  revalidatePath('/admin/teacher-resources');

  return { ok: true, resourceId: docId, status: 'pending' };
}
