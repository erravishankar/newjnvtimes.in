import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function LoginRedirectPage({
  searchParams
}: {
  searchParams?: Promise<{ next?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  const rawNext = typeof sp?.next === 'string' ? sp.next.trim() : '';
  const safeNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '';
  redirect(safeNext ? `/admin/login?next=${encodeURIComponent(safeNext)}` : '/admin/login');
}
