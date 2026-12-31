/* ==========================================================================
   Public Alumni Directory & Mentorship Types (/types/alumni.ts)
   - Strict PII boundary: public cards NEVER include phone, email, WhatsApp
     handles, or Aadhaar/ID digits.
   ========================================================================== */

export interface PublicAlumniCard {
  id: string;
  name: string;
  batchYear: number;
  domain: string;
  roleSummary: string;
  verified: boolean;
  mentorshipOpen: boolean;
}

export interface MentorshipRequestPayload {
  alumniId: string;
  studentName: string;
  targetExamOrGoal: string;
  question: string;
}

export interface MentorshipRequestDoc extends MentorshipRequestPayload {
  schoolId: string;
  status: 'pending_review';
  createdAt: string;
}
