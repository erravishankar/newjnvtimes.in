/* ==========================================================================
   Teacher Resource Constants & Types (/data/teacherResources.ts)
   - Shared across Server Actions, Admin Queue & Public Library.
   ========================================================================== */

export const TEACHER_EXAM_CATEGORIES = [
  'JNVST',
  'CTET',
  'BPSC TRE',
  'STET',
  'SSC/Railways',
  'Board Exams',
  'General'
] as const;

export type TeacherExamCategory = (typeof TEACHER_EXAM_CATEGORIES)[number];

export const TEACHER_RESOURCE_TYPES = [
  'Notes',
  'Lesson Plan',
  'PYQ/Worksheet',
  'Mock Test',
  'Syllabus Guide'
] as const;

export type TeacherResourceType = (typeof TEACHER_RESOURCE_TYPES)[number];

export const TEACHER_SUBJECTS = [
  'Maths',
  'Science',
  'Hindi',
  'English',
  'Reasoning',
  'Pedagogy',
  'GK/Current Affairs'
] as const;

export interface PublicTeacherResource {
  resourceId: string;
  title: string;
  subject: string;
  examCategory: TeacherExamCategory;
  resourceType: TeacherResourceType;
  resourceUrl: string;
  teacherName: string;
  schoolOrAffiliation: string;
  description: string;
  createdAt: string;
}
