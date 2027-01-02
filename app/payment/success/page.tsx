import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function PaymentSuccessRedirect({
  searchParams
}: {
  searchParams?: Promise<{ txnid?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  const txnid = typeof sp?.txnid === 'string' ? sp.txnid.trim() : '';
  const qs = new URLSearchParams({ status: 'success' });
  if (txnid) qs.set('txnid', txnid);
  redirect(`/payment/status?${qs.toString()}`);
}
