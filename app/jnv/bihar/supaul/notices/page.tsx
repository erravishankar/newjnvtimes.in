import type { Metadata } from 'next';
import Link from 'next/link';
import { Bell, Sparkles } from 'lucide-react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { JnvSupaulNotices } from '../../../../../components/JnvSupaulNotices';
import { SupaulSubNav } from '../../../../../components/SupaulSubNav';
import { JNV_SUPAUL_PROFILE } from '../../../../../data/jnv-supaul';
import {
  JNV_SUPAUL_STATIC_NOTICES,
  type NoticeItem,
  type SupaulNoticeCategory
} from '../../../../../data/jnv-supaul-notices';
import { db, isFirebaseReady } from '../../../../../lib/firebase';

export const revalidate = 900; // 15m ISR

export const metadata: Metadata = {
  title: { absolute: 'JNV Supaul Notices, Circulars & TC / Migration | JNVTimes' },
  description:
    'Supaul district JNV admission circulars, admit card advisories, result notices, recruitment updates, and official Navodaya Vidyalaya Samiti links.',
  alternates: { canonical: 'https://jnvtimes.in/jnv/bihar/supaul/notices' }
};

async function loadSupaulNotices(): Promise<NoticeItem[]> {
  const merged = new Map<string, NoticeItem>();
  for (const item of JNV_SUPAUL_STATIC_NOTICES) merged.set(item.id, item);

  // Optional Spark-safe server-side read of `alerts` (scoped limit 15; zero client reads)
  if (isFirebaseReady && db) {
    try {
      const q = query(collection(db, 'alerts'), orderBy('publishedAt', 'desc'), limit(15));
      const snap = await getDocs(q);
      for (const doc of snap.docs) {
        const d = doc.data() as Record<string, unknown>;
        const stateSlug = typeof d.stateSlug === 'string' ? d.stateSlug : undefined;
        if (stateSlug && stateSlug !== 'bihar') continue;
        const cat = String(d.category || 'admission') as SupaulNoticeCategory;
        const validCat: SupaulNoticeCategory = ['admission', 'admit-card', 'result', 'recruitment'].includes(cat)
          ? cat
          : 'admission';
        const titleEn = String(d.titleEn || d.title || '').trim();
        if (!titleEn) continue;
        merged.set(doc.id, {
          id: doc.id,
          titleEn,
          titleHi: String(d.titleHi || titleEn),
          category: validCat,
          publishedAt: String(d.publishedAt || '2026-12-30').slice(0, 10),
          isPinned: Boolean(d.isPinned),
          summaryEn: String(d.summaryEn || d.summary || 'Official alert update — verify details on navodaya.gov.in.'),
          summaryHi: String(d.summaryHi || d.summaryEn || d.summary || 'आधिकारिक अलर्ट अपडेट — navodaya.gov.in पर विवरण सत्यापित करें।'),
          officialUrl: typeof d.officialUrl === 'string' ? d.officialUrl : 'https://navodaya.gov.in/'
        });
      }
    } catch {
      // Static fallback stays active when offline or rules/collection empty
    }
  }

  return Array.from(merged.values());
}

export default async function JnvSupaulNoticesPage() {
  const notices = await loadSupaulNotices();

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <SupaulSubNav active="notices" verificationStatus={JNV_SUPAUL_PROFILE.verificationStatus} />

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-new inline-flex items-center gap-1">
              <Bell size={12} /> 15m ISR · Last Verified: {JNV_SUPAUL_PROFILE.lastVerifiedAt}
            </span>
            <Link
              href="/e-jnv?school=bihar-supaul&tab=notices"
              className="btn btn-ghost btn-sm no-print"
            >
              <Sparkles size={13} /> Ask e-JNV Tutor
            </Link>
          </div>
          <h1 className="page-title">JNV Supaul — Notices, Circulars & TC / Migration</h1>
          <p className="page-subtitle">
            Bilingual filterable feed for admission, admit card, result, and recruitment notices relevant to JNV Supaul (Patna Region).
          </p>
        </header>

        <section className="panel-card glass">
          <JnvSupaulNotices items={notices} />
        </section>
      </div>
    </main>
  );
}
