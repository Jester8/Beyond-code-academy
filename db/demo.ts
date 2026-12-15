import type { Sql } from '../lib/db.ts';
import { hashPassword } from '../lib/password.ts';
import { addDays, lagosDay, lagosTime } from '../lib/rules.ts';

/**
 * Accounts for trying the Academy on your own computer.
 * They are never created when DATABASE_URL is set, so they do not exist online.
 */
export const DEMO_PASSWORD = 'beyond-local-2027';
export const DEMO_USERS = [
  ['Demo Student', 'student@academy.test', 'student'],
  ['Demo Tutor', 'tutor@academy.test', 'tutor'],
  ['Demo Admin', 'admin@academy.test', 'admin'],
] as const;

/** [title, course or null for everyone, days from today, start time in Nigeria, minutes, seats or null, what it covers] */
const DEMO_CLASSES = [
  ['JavaScript office hours', 'JS101', 0, 'now', 60, null, 'Bring any JavaScript question, from your first loop to async code.'],
  ['Build your first web page, live', 'FE101', 1, '18:00', 90, 40, 'We write a full page together in HTML and CSS, then put it online.'],
  ['UI/UX: a critique of your Figma screens', 'UX101', 2, '17:00', 60, 25, 'Share a screen you designed and get direct, kind feedback.'],
  ['Pricing your first freelance project', 'SL102', 3, '19:00', 60, null, 'How to price by value, write a short proposal and hold your price.'],
  ['Ask me anything: starting a career in tech', null, 4, '16:00', 45, null, 'For anyone choosing a path in tech: roles, salaries, portfolios and first jobs.'],
  ['Excel to dashboards in one hour', 'DA101', 6, '18:00', 60, 50, 'Clean a real dataset and turn it into a dashboard you can show a client.'],
] as const;

export async function seedDemo(q: Sql) {
  const [{ n }] = await q.query<{ n: number }>('select count(*)::int as n from users');
  if (!n) {
    const hash = await hashPassword(DEMO_PASSWORD);
    for (const [name, email, role] of DEMO_USERS) {
      await q.query('insert into users (name, email, role, password_hash) values ($1, $2, $3, $4)', [name, email, role, hash]);
    }
    await q.query("insert into promo_codes (code) values ('BC27-DEMO-CODE') on conflict do nothing");
  }
  const [{ classes }] = await q.query<{ classes: number }>('select count(*)::int as classes from live_classes');
  const [tutor] = await q.query<{ id: string; name: string }>("select id, name from users where email = 'tutor@academy.test'");
  if (classes || !tutor) return;
  const today = lagosDay(new Date());
  for (const [title, course, days, time, minutes, capacity, description] of DEMO_CLASSES) {
    const starts = time === 'now' ? new Date(Date.now() - 10 * 60_000) : lagosTime(addDays(today, days), time)!;
    await q.query(
      `insert into live_classes (course_code, title, description, tutor_id, tutor_name, starts_at, minutes, capacity)
       values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [course, title, description, tutor.id, tutor.name, starts.toISOString(), minutes, capacity],
    );
  }
}
