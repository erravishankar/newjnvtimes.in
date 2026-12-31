import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AdminNav } from '../../components/AdminNav';
import { getAdminAuth } from '../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  robots: { index: false, follow: false }
};

export default async function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const hdrs = await headers();
  const pathname = hdrs.get('x-pathname') || '';

  // Allow /admin/login to render cleanly without redirect loop
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    const nextPath = pathname.startsWith('/admin') ? pathname : '/admin/orders';
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const adminAuth = await getAdminAuth();
  if (!adminAuth) {
    return (
      <>
        <AdminNav />
        <main className="page-shell">
          <div className="container" style={{ maxWidth: 560 }}>
            <section className="panel-card glass">
              <h1 className="page-title">Admin SDK Unconfigured</h1>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Configure <code>FIREBASE_SERVICE_ACCOUNT_JSON</code> on the server to access admin routes.
              </p>
              <Link href="/" className="btn btn-primary btn-sm w-fit min-h-[44px]">
                Back to Site
              </Link>
            </section>
          </div>
        </main>
      </>
    );
  }

  let decoded: { uid: string; admin?: boolean };
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    const nextPath = pathname.startsWith('/admin') ? pathname : '/admin/orders';
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  if (decoded.admin !== true) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 560 }}>
          <section className="panel-card glass">
            <span className="badge badge-amber w-fit">403 Forbidden</span>
            <h1 className="page-title">Admin Access Required</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Your account does not carry the <code>admin: true</code> custom claim required for this section.
            </p>
            <Link href="/" className="btn btn-primary btn-sm w-fit min-h-[44px]">
              Back to Site
            </Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <>
      <AdminNav />
      {children}
    </>
  );
}
