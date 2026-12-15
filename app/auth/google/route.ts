import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { callbackUrl, COOKIE, google, start } from '@/lib/google';
import { safePath } from '@/lib/rules';

export async function GET(request: NextRequest) {
  const next = safePath(request.nextUrl.searchParams.get('next'), '');
  const app = google();
  const back = request.nextUrl.searchParams.get('from') === 'sign-up' ? '/sign-up' : '/sign-in';
  if (!app) redirect(`${back}?error=google-off${next ? `&next=${encodeURIComponent(next)}` : ''}`);
  const { url, state, verifier } = start(app.id, callbackUrl(request.nextUrl.origin));
  (await cookies()).set(COOKIE, `${state}.${verifier}.${Buffer.from(next).toString('base64url')}`, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/auth/google', maxAge: 600,
  });
  redirect(url);
}
