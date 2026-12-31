import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { LoginClient } from '../../components/LoginClient';
import { getAdminAuth } from '../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Sign In | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/login' },
  robots: { index: false, follow: false }
};

export default async function LoginPage({
  searchParams
}: {
  searchParams?: Promise<{ next?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  const rawNext = typeof sp?.next === 'string' ? sp.next.trim() : '';
  const safeNext =
    rawNext.startsWith('/') && !rawNext.startsWith('//') && !rawNext.startsWith('/login')
      ? rawNext
      : '/my-courses';

  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (sessionCookie) {
    const adminAuth = await getAdminAuth();
    if (adminAuth) {
      try {
        await adminAuth.verifySessionCookie(sessionCookie, true);
        redirect(safeNext);
      } catch {
        // invalid/expired cookie -> render login page
      }
    }
  }

  return (
    <main className="page-shell">
      <div className="container max-w-md">
        <LoginClient nextPath={safeNext} />
      </div>
    </main>
  );
}
