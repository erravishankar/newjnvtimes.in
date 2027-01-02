import type { AdminFirestoreLike } from './firebase-admin';

export type ProfilePurpose = 'student' | 'affiliate' | 'alumni' | 'teacher';

export interface MissingProfileItem {
  key: string;
  labelEn: string;
  labelHi: string;
  href: string;
  quickEditable?: boolean;
}

export interface ProfileCompletenessResult {
  uid: string;
  primaryPurpose: ProfilePurpose;
  completionPercent: number;
  isComplete: boolean;
  emailRemindersOptIn: boolean;
  displayName: string;
  cityState: string;
  targetExam: string;
  jnvName: string;
  missingItems: MissingProfileItem[];
}

export async function evaluateUserProfileCompleteness(
  db: AdminFirestoreLike,
  uid: string,
  authFallback?: { name?: string; email?: string }
): Promise<ProfileCompletenessResult> {
  const [userSnap, studentSnap, alumniSnap, appSnap, affSnap, teacherSnap] = await Promise.all([
    db.collection('users').doc(uid).get().catch(() => null),
    db.collection('studentProgress').doc(uid).get().catch(() => null),
    db.collection('alumniProfiles').doc(uid).get().catch(() => null),
    db.collection('affiliateApplications').doc(`app_${uid}`).get().catch(() => null),
    db.collection('affiliates').where('userId', '==', uid).limit(1).get().catch(() => ({ docs: [] })),
    db.collection('teacherResources').where('userId', '==', uid).limit(1).get().catch(() => ({ docs: [] }))
  ]);

  const u = (userSnap?.exists ? userSnap.data() : {}) as Record<string, unknown>;
  const st = (studentSnap?.exists ? studentSnap.data() : {}) as Record<string, unknown>;
  const al = (alumniSnap?.exists ? alumniSnap.data() : {}) as Record<string, unknown>;
  const app = (appSnap?.exists ? appSnap.data() : {}) as Record<string, unknown>;
  const aff = (affSnap.docs[0]?.data() || {}) as Record<string, unknown>;
  const hasTeacher = teacherSnap.docs.length > 0;

  const explicitPurpose = String(u.purpose || '').toLowerCase();
  let primaryPurpose: ProfilePurpose = 'student';
  if (
    explicitPurpose === 'affiliate' ||
    explicitPurpose === 'alumni' ||
    explicitPurpose === 'teacher' ||
    explicitPurpose === 'student'
  ) {
    primaryPurpose = explicitPurpose;
  } else if (affSnap.docs.length > 0 || appSnap?.exists) {
    primaryPurpose = 'affiliate';
  } else if (alumniSnap?.exists) {
    primaryPurpose = 'alumni';
  } else if (hasTeacher) {
    primaryPurpose = 'teacher';
  }

  const displayName = String(
    u.displayName || u.fullName || app.applicantName || al.fullName || authFallback?.name || ''
  ).trim();
  const hasPhone = Boolean(u.phoneMasked || u.phoneHash || app.phoneMasked || app.phoneHash);
  const cityState = String(u.cityState || app.cityState || al.city || '').trim();
  const targetExam = String(u.targetExam || st.targetExam || '').trim();
  const jnvName = String(u.jnvName || app.jnvAlumni || al.jnvName || '').trim();
  const emailRemindersOptIn = u.emailRemindersOptIn !== false;

  const checks: Array<{ ok: boolean; item: MissingProfileItem }> = [
    {
      ok: displayName.length >= 2,
      item: {
        key: 'displayName',
        labelEn: 'Full Name',
        labelHi: 'पूरा नाम',
        href: '/student',
        quickEditable: true
      }
    },
    {
      ok: cityState.length >= 2,
      item: {
        key: 'cityState',
        labelEn: 'City & State',
        labelHi: 'शहर एवं राज्य',
        href: '/student',
        quickEditable: true
      }
    },
    {
      ok: hasPhone,
      item: {
        key: 'phone',
        labelEn: 'Mobile / WhatsApp Number',
        labelHi: 'मोबाइल / WhatsApp नंबर',
        href: primaryPurpose === 'affiliate' ? '/affiliate/apply' : '/student',
        quickEditable: true
      }
    }
  ];

  if (primaryPurpose === 'affiliate') {
    const hasCode = Boolean(aff.code || app.requestedCode);
    const payoutMasked = String(aff.payoutRefMasked || app.payoutRefMasked || '');
    const hasPayout = Boolean(payoutMasked && payoutMasked !== 'pending-setup' && payoutMasked !== '****');
    const hasChannel = Boolean(aff.promotionUrl || app.promotionUrl);

    checks.push(
      {
        ok: hasCode && hasChannel,
        item: {
          key: 'affiliateChannel',
          labelEn: 'Referral Code & Channel URL',
          labelHi: 'रेफरल कोड व चैनल लिंक',
          href: '/affiliate/apply'
        }
      },
      {
        ok: hasPayout,
        item: {
          key: 'affiliatePayout',
          labelEn: 'UPI / Bank Payout Details (for withdrawals)',
          labelHi: 'UPI / बैंक भुगतान विवरण (निकासी हेतु)',
          href: affSnap.docs.length > 0 ? '/affiliate' : '/affiliate/apply'
        }
      }
    );
  } else if (primaryPurpose === 'alumni') {
    checks.push(
      {
        ok: Boolean(al.jnvName && al.passoutYear),
        item: {
          key: 'alumniBatch',
          labelEn: 'JNV School & Passout Batch',
          labelHi: 'JNV विद्यालय व पासआउट बैच',
          href: '/alumni'
        }
      },
      {
        ok: Boolean(al.currentRole),
        item: {
          key: 'alumniRole',
          labelEn: 'Current Role & Mentorship Topics',
          labelHi: 'वर्तमान पद व मेंटरशिप विषय',
          href: '/alumni'
        }
      }
    );
  } else if (primaryPurpose === 'teacher') {
    checks.push({
      ok: hasTeacher || Boolean(u.schoolOrAffiliation),
      item: {
        key: 'teacherProfile',
        labelEn: 'Teaching Subject & Resource Profile',
        labelHi: 'शिक्षण विषय व संसाधन प्रोफाइल',
        href: '/teacher'
      }
    });
  } else {
    checks.push({
      ok: targetExam.length >= 2,
      item: {
        key: 'targetExam',
        labelEn: 'Target Exam (e.g. JNVST, SSC CGL, NEET)',
        labelHi: 'लक्ष्य परीक्षा (जैसे JNVST, SSC CGL, NEET)',
        href: '/student',
        quickEditable: true
      }
    });
  }

  const completedCount = checks.filter((c) => c.ok).length;
  const completionPercent = Math.round((completedCount / checks.length) * 100);
  const missingItems = checks.filter((c) => !c.ok).map((c) => c.item);

  return {
    uid,
    primaryPurpose,
    completionPercent,
    isComplete: missingItems.length === 0,
    emailRemindersOptIn,
    displayName,
    cityState,
    targetExam,
    jnvName,
    missingItems
  };
}
