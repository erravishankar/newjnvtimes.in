import type { Metadata } from 'next';
import { getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin Affiliate Applications | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/admin/affiliates' },
  robots: { index: false, follow: false }
};

export default async function AdminAffiliatesPage() {
  const db = await getAdminDb();
  const snap = db
    ? await db
        .collection('affiliateApplications')
        .orderBy('createdAt', 'desc')
        .limit(50)
        .get()
        .catch(() => ({ docs: [] }))
    : { docs: [] };

  const apps = snap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      id: doc.id,
      requestedCode: String(d.requestedCode || '—'),
      payoutMethod: String(d.payoutMethod || 'upi'),
      payoutRefMasked: String(d.payoutRefMasked || '****'),
      status: String(d.status || 'pending_review'),
      createdAt: String(d.createdAt || '')
    };
  });

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Admin Only · Network-Only</span>
          <h1 className="page-title">Affiliate Applications Queue</h1>
          <p className="page-subtitle">
            Review masked UPI/bank affiliate applications (approval locks unique codes via <code>affiliateCodes/&#123;code&#125;</code>).
          </p>
        </header>

        {apps.length === 0 ? (
          <section className="panel-card glass">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              No affiliate applications submitted yet.
            </p>
          </section>
        ) : (
          <div className="grid gap-3">
            {apps.map((a) => (
              <article key={a.id} className="panel-card glass flex-row flex-wrap items-center justify-between gap-3">
                <div>
                  <strong className="font-mono">{a.requestedCode}</strong> · {a.payoutMethod.toUpperCase()} ({a.payoutRefMasked})
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    ID: <code>{a.id}</code> · {a.createdAt}
                  </div>
                </div>
                <span className="badge badge-amber uppercase text-[10px]">{a.status}</span>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
