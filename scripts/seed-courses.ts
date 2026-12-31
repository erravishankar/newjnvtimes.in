/* ==========================================================================
   Idempotent Course & Lesson Seeder (/scripts/seed-courses.ts)
   - Usage:
       npx tsx scripts/seed-courses.ts --course=jnvst-class-6
       npx tsx scripts/seed-courses.ts --course=all
   - Add `--apply` to write to Firestore (defaults to dry-run preview).
   - Reads credentials from FIREBASE_SERVICE_ACCOUNT_JSON or
     FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY.
   ========================================================================== */

import { COURSE_SEEDS, type CourseSeed } from '../data/courseCatalog';

function parseArgs() {
  const args = process.argv.slice(2);
  let courseArg = 'jnvst-class-6';
  let apply = false;
  for (const a of args) {
    if (a.startsWith('--course=')) courseArg = a.slice('--course='.length).trim();
    if (a === '--apply') apply = true;
  }
  return { courseArg, apply };
}

async function initAdminDb() {
  const mod = await import('firebase-admin');
  const admin = mod.default || mod;
  if (admin.apps.length === 0) {
    const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (rawJson) {
      admin.initializeApp({
        credential: admin.credential.cert(JSON.parse(rawJson))
      });
    } else {
      const projectId = process.env.FIREBASE_PROJECT_ID;
      const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
      const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
      if (!projectId || !clientEmail || !privateKey) {
        throw new Error(
          'Missing FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_PROJECT_ID/CLIENT_EMAIL/PRIVATE_KEY'
        );
      }
      admin.initializeApp({
        credential: admin.credential.cert({ projectId, clientEmail, privateKey })
      });
    }
  }
  return admin.firestore();
}

async function main() {
  const { courseArg, apply } = parseArgs();
  const targets: CourseSeed[] =
    courseArg === 'all'
      ? COURSE_SEEDS
      : COURSE_SEEDS.filter((c) => c.id === courseArg || c.slug === courseArg);

  if (targets.length === 0) {
    console.error(`No course found matching --course=${courseArg}`);
    process.exit(1);
  }

  console.log(
    `[seed-courses] Mode: ${apply ? 'APPLY (writing to Firestore)' : 'DRY-RUN (no writes)'}`
  );

  for (const c of targets) {
    console.log(
      `  • ${c.id} (${c.title}) — ₹${c.price} (MRP ₹${c.mrp}) — ${c.lessons.length} lessons`
    );
  }

  if (!apply) {
    console.log('[seed-courses] Dry-run complete. Re-run with --apply to write to Firestore.');
    return;
  }

  const db = await initAdminDb();
  const nowIso = new Date().toISOString();

  for (const course of targets) {
    const courseRef = db.collection('courses').doc(course.id);
    await courseRef.set(
      {
        id: course.id,
        slug: course.slug,
        title: course.title,
        category: course.category,
        price: course.price,
        mrp: course.mrp,
        level: course.level,
        language: course.language,
        description: course.summary,
        summary: course.summary,
        outcomes: course.outcomes,
        image: course.thumbnailUrl,
        thumbnailUrl: course.thumbnailUrl,
        lessonsCount: course.lessons.length,
        durationMinutes: course.durationMinutes,
        active: course.active,
        updatedAt: nowIso
      },
      { merge: true }
    );

    const batch = db.batch();
    for (const lesson of course.lessons) {
      const lessonRef = courseRef.collection('lessons').doc(lesson.id);
      batch.set(
        lessonRef,
        {
          id: lesson.id,
          order: lesson.order,
          title: lesson.title,
          moduleTitle: lesson.moduleTitle,
          type: lesson.type,
          duration: `${lesson.durationMinutes} min`,
          durationMinutes: lesson.durationMinutes,
          isPreview: lesson.isPreview,
          ...(lesson.videoUrl ? { videoUrl: lesson.videoUrl } : {}),
          ...(lesson.pdfUrl ? { pdfUrl: lesson.pdfUrl } : {}),
          content: lesson.contentMarkdown,
          contentMarkdown: lesson.contentMarkdown,
          quizQuestions: lesson.quizQuestions,
          updatedAt: nowIso
        },
        { merge: true }
      );
    }
    await batch.commit();
    console.log(`[seed-courses] Seeded ${course.id} with ${course.lessons.length} lessons.`);
  }
}

main().catch((err) => {
  console.error('[seed-courses] Failed:', err);
  process.exit(1);
});
