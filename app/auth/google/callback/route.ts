import { timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { callbackUrl, COOKIE, google, readIdToken } from '@/lib/google';
import { safePath } from '@/lib/rules';
import { startSession } from '@/lib/session';

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function GET(request: NextRequest) {
  const jar = await cookies();
  const [state = '', verifier = '', nextB64 = ''] = (jar.get(COOKIE)?.value ?? '').split('.');
  jar.delete({ name: COOKIE, path: '/auth/google' });
  const next = safePath(Buffer.from(nextB64, 'base64url').toString('utf8'), '');
  const fail = (error: string) => redirect(`/sign-in?error=${error}${next ? `&next=${encodeURIComponent(next)}` : ''}`);

  const app = google();
  if (!app) fail('google-off');
  const params = request.nextUrl.searchParams;
  const code = params.get('code');
  if (!code || !state || !verifier || !same(params.get('state') ?? '', state)) fail('google-failed');

  let person: ReturnType<typeof readIdToken> = null;
  try {
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, cache: 'no-store',
      body: new URLSearchParams({ code: code!, client_id: app!.id, client_secret: app!.secret, code_verifier: verifier, grant_type: 'authorization_code', redirect_uri: callbackUrl(request.nextUrl.origin) }),
    });
    if (res.ok) person = readIdToken(String((await res.json()).id_token ?? ''), app!.id);
  } catch { /* network trouble: treated as a failed sign-in below */ }
  if (!person) fail('google-failed');
  if (!person!.verified) fail('google-unverified');

  const q = await db();
  const [found] = await q.query('select id, status from users where lower(email) = $1', [person!.email]);
  if (found) {
    if (found.status !== 'active') fail('suspended');
    await startSession(found.id);
    redirect(next || '/dashboard');
  }
  const [user] = await q.query('insert into users (name, email) values ($1, $2) on conflict do nothing returning id', [person!.name, person!.email]);
  if (!user) fail('google-failed');
  await startSession(user.id);
  redirect(`/welcome?next=${encodeURIComponent(next)}`);
}
