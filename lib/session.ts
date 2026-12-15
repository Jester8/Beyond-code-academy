import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from './db.ts';
import { hashToken, newToken } from './password.ts';

const COOKIE = 'academy_session';
const DAYS = 30;

export type User = { id: string; name: string; email: string; role: 'student' | 'tutor' | 'admin'; onboarded: boolean; complete: boolean };

export async function startSession(userId: string) {
  const token = newToken();
  const q = await db();
  await q.query('delete from sessions where expires_at < now()');
  await q.query(`insert into sessions (token_hash, user_id, expires_at) values ($1, $2, now() + interval '${DAYS} days')`, [hashToken(token), userId]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: DAYS * 86400,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await (await db()).query('delete from sessions where token_hash = $1', [hashToken(token)]);
  jar.delete(COOKIE);
}

export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [user] = await (await db()).query<User>(
    `select u.id, u.name, u.email, u.role, exists (select 1 from onboarding o where o.user_id = u.id) as onboarded,
            (u.phone is not null and u.date_of_birth is not null and u.gender is not null and u.location is not null) as complete
       from sessions s join users u on u.id = s.user_id
      where s.token_hash = $1 and s.expires_at > now() and u.status = 'active'`,
    [hashToken(token)],
  );
  return user ?? null;
});

export async function requireUser(next: string) {
  return (await currentUser()) ?? redirect(`/sign-in?next=${encodeURIComponent(next)}`);
}

/** For pages and for every admin action: hiding a button is not protection. */
export async function requireAdmin() {
  const user = await requireUser('/admin');
  if (user.role !== 'admin') redirect('/dashboard');
  return user;
}
