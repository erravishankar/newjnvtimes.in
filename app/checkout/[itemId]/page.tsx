import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { PayUCheckoutCard } from '../../../components/PayUCheckoutCard';
import { getCourseBySlug } from '../../../data/courses-catalog';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Checkout | JNV Times' },
  robots: { index: false, follow: false }
};

type CatalogItem = {
  title?: string;
  price?: number;
  active?: boolean;
  description?: string;
};

type Params = Promise<{
  itemId: string;
}>;

export default async function CheckoutPage({ params }: { params: Params }) {
  const { itemId } = await params;
  const cleanItemId = decodeURIComponent(itemId).trim();
  if (!cleanItemId) {
    notFound();
  }

  // 1. Verify authenticated user session
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('__session')?.value;
  if (!sessionCookie) {
    redirect(`/login?next=${encodeURIComponent(`/checkout/${cleanItemId}`)}`);
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 520 }}>
          <section className="panel-card glass">
            <h1 className="page-title">Checkout Temporarily Unavailable</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Server payment configuration is pending. Please check back shortly.
            </p>
            <Link href="/courses" className="btn btn-primary btn-sm w-fit">
              Back to Courses
            </Link>
          </section>
        </div>
      </main>
    );
  }

  let uid = '';
  let defaultName = '';
  let defaultEmail = '';
  let defaultPhone = '';

  try {
    const decoded = (await adminAuth.verifySessionCookie(sessionCookie, true)) as {
      uid: string;
      name?: string;
      email?: string;
      phone_number?: string;
    };
    uid = decoded.uid;
    defaultName = decoded.name ?? '';
    defaultEmail = decoded.email ?? '';
    defaultPhone = (decoded.phone_number ?? '').replace(/^\+91/, '').replace(/\D/g, '');
  } catch {
    redirect(`/login?next=${encodeURIComponent(`/checkout/${cleanItemId}`)}`);
  }

  // 2. Load authoritative item & price from Firestore `courses` collection (fallback to static catalog)
  const itemSnap = await db.collection('courses').doc(cleanItemId).get();
  const staticCourse = !itemSnap.exists ? getCourseBySlug(cleanItemId) : undefined;
  if (!itemSnap.exists && !staticCourse) {
    notFound();
  }

  const item = (itemSnap.exists
    ? itemSnap.data() || {}
    : {
        title: staticCourse?.titleEn,
        price: staticCourse?.priceInr,
        active: true,
        description: staticCourse?.subtitleEn
      }) as CatalogItem;
  const price = Number(item.price ?? 0);

  if (item.active === false || Number.isNaN(price) || price <= 0) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 520 }}>
          <section className="panel-card glass">
            <span className="badge badge-amber w-fit">Item Unavailable</span>
            <h1 className="page-title">Not Available for Purchase</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              This item is currently unavailable for online checkout.
            </p>
            <Link href="/courses" className="btn btn-primary btn-sm w-fit">
              Back to Courses
            </Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="text-center flex flex-col gap-1">
          <Link href="/courses" className="text-xs underline" style={{ color: 'var(--cyan-text)' }}>
            ← Back to JNV Times Courses
          </Link>
          <h1 className="page-title">Complete Your Order</h1>
          {item.description && (
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {item.description}
            </p>
          )}
        </div>

        <PayUCheckoutCard
          itemId={cleanItemId}
          itemTitle={item.title ?? cleanItemId}
          amount={price}
          buyerUserId={uid}
          defaultName={defaultName}
          defaultEmail={defaultEmail}
          defaultPhone={defaultPhone}
        />
      </div>
    </main>
  );
}
