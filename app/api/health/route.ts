import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Lightweight uptime & Firestore connectivity endpoint for UptimeRobot / BetterStack.
 * Never exposes API keys or secrets.
 */
export async function GET() {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '';
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '';
  let firestoreConnected = false;

  if (projectId) {
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/notices?pageSize=1${apiKey ? `&key=${encodeURIComponent(apiKey)}` : ''}`;
      const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(3500) });
      firestoreConnected = res.ok;
    } catch {
      firestoreConnected = false;
    }
  }

  return NextResponse.json(
    {
      status: 'ok',
      app: 'jnvtimes.in',
      firestoreConnected,
      timestamp: new Date().toISOString()
    },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store' }
    }
  );
}
