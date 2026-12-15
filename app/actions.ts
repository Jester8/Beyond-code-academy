'use server';

import { randomInt } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { FormState } from '@/components/action-form';
import { db } from '@/lib/db';
import { joinCourse } from '@/lib/enrol';
import { enrolledCodes, findCourse } from '@/lib/learning';
import { checkPassword, hashPassword } from '@/lib/password';
import { CODE_SPACE, detailsProblem, formatCode, isEmail, openLessons, previewLesson, publishProblems, QUESTIONS, safePath } from '@/lib/rules';
import { currentUser, endSession, requireAdmin, requireUser, startSession } from '@/lib/session';

const field = (data: FormData, name: string, max = 200) => String(data.get(name) ?? '').trim().slice(0, max);

/* Accounts */

const readDetails = (data: FormData) => ({ phone: field(data, 'phone', 20), dob: field(data, 'dob', 10), gender: field(data, 'gender', 10), location: field(data, 'location', 40) });

/** For people who signed up with Google: the details the sign-up form would have asked for. */
export async function saveDetails(_: FormState, data: FormData): Promise<FormState> {
  const user = await requireUser('/welcome');
  const details = readDetails(data);
  const problem = detailsProblem(details);
  if (problem) return { error: problem };
  const q = await db();
  await q.query('update users set phone = $2, date_of_birth = $3::date, gender = $4, location = $5 where id = $1', [user.id, details.phone, details.dob, details.gender, details.location]);
  const next = safePath(data.get('next'));
  revalidatePath('/welcome');
  revalidatePath('/dashboard');
  redirect(user.onboarded ? next : `/welcome?next=${encodeURIComponent(next)}`);
}

export async function signUp(_: FormState, data: FormData): Promise<FormState> {
  const first = field(data, 'first', 40);
  const last = field(data, 'last', 40);
  const email = field(data, 'email', 254).toLowerCase();
  const details = readDetails(data);
  const password = String(data.get('password') ?? '');
  if (!first || !last) return { error: 'Enter your first and last name as you want them on your certificate.' };
  if (!isEmail(email)) return { error: 'Check your email address. It should look like name@example.com.' };
  const problem = detailsProblem(details);
  if (problem) return { error: problem };
  if (password.length < 8) return { error: 'Use at least 8 characters for your password.' };
  if (password.length > 200) return { error: 'Use a password shorter than 200 characters.' };
  const [user] = await (await db()).query(
    `insert into users (name, email, phone, date_of_birth, gender, location, password_hash)
     values ($1, $2, $3, $4::date, $5, $6, $7) on conflict do nothing returning id`,
    [`${first} ${last}`, email, details.phone, details.dob, details.gender, details.location, await hashPassword(password)],
  );
  if (!user) return { error: 'An account already uses this email. Sign in instead.' };
  await startSession(user.id);
  redirect(`/welcome?next=${encodeURIComponent(safePath(data.get('next'), ''))}`);
}

export async function signIn(_: FormState, data: FormData): Promise<FormState> {
  const email = field(data, 'email', 254).toLowerCase();
  const q = await db();
  await q.query("delete from sign_in_attempts where at < now() - interval '15 minutes'");
  const [{ n }] = await q.query('select count(*)::int as n from sign_in_attempts where key = $1', [email]);
  if (n >= 8) return { error: 'Too many tries. Wait 15 minutes, then try again.' };
  const [user] = await q.query('select id, password_hash, status from users where lower(email) = $1', [email]);
  if (!(await checkPassword(String(data.get('password') ?? '').slice(0, 200), user?.password_hash))) {
    await q.query('insert into sign_in_attempts (key) values ($1)', [email]);
    return { error: 'That email and password do not match.' };
  }
  if (user.status !== 'active') return { error: 'This account is suspended. Please contact the Academy team.' };
  await q.query('delete from sign_in_attempts where key = $1', [email]);
  await startSession(user.id);
  redirect(safePath(data.get('next')));
}

export async function signOut() {
  await endSession();
  redirect('/');
}

export async function saveOnboarding(_: FormState, data: FormData): Promise<FormState> {
  const user = await requireUser('/welcome');
  const answers = Object.entries(QUESTIONS).map(([key, { options }]) => {
    const value = field(data, key);
    return Object.hasOwn(options, value) ? value : null;
  });
  if (answers.includes(null)) return { error: 'Please answer all four questions. It takes less than a minute.' };
  await (await db()).query(
    `insert into onboarding (user_id, level, interest, goal, hours) values ($1, $2, $3, $4, $5)
     on conflict (user_id) do update set level = excluded.level, interest = excluded.interest, goal = excluded.goal, hours = excluded.hours`,
    [user.id, ...answers],
  );
  redirect(safePath(data.get('next')));
}

/* Learning */

export async function join(_: FormState, data: FormData): Promise<FormState> {
  const code = field(data, 'course', 10).toUpperCase();
  const user = await requireUser(`/courses/${code}`);
  if (user.role !== 'student') return { error: 'Only student accounts can join a course.' };
  const result = await joinCourse(await db(), user, code, field(data, 'promo', 40));
  if (!result.ok) return { error: result.error };
  redirect('/dashboard');
}

export async function joinWaitingList(_: FormState, data: FormData): Promise<FormState> {
  const code = field(data, 'course', 10).toUpperCase();
  const user = await requireUser(`/courses/${code}`);
  if (!(await findCourse(code))) return { error: 'We could not find that course.' };
  await (await db()).query('insert into waiting_list (user_id, course_code) values ($1, $2) on conflict do nothing', [user.id, code]);
  return { note: 'You are on the waiting list. Your place is saved to your account.' };
}

export type QuizResult = { passed: boolean; saved: boolean; marks: Record<string, { right: boolean; why: string }>; error?: string };

export async function checkQuiz(courseCode: string, lessonId: string, picked: Record<string, number>): Promise<QuizResult> {
  const none = { passed: false, saved: false, marks: {} };
  const [user, course] = await Promise.all([currentUser(), findCourse(String(courseCode))]);
  if (!course || !openLessons(course).some((l) => l.id === lessonId)) return { ...none, error: 'This lesson is not open.' };
  const joined = user ? (await enrolledCodes(user.id)).has(course.code) : false;
  if (!joined && previewLesson(course)?.id !== lessonId && (!user || user.role === 'student')) return { ...none, error: 'Join this course to take the quiz.' };

  const q = await db();
  const questions = await q.query('select id, answer, why from questions where lesson_id = $1', [lessonId]);
  const marks: QuizResult['marks'] = Object.fromEntries(questions.map((x) => [
    x.id, { right: picked?.[x.id] === x.answer, why: x.why },
  ]));
  const passed = questions.length > 0 && Object.values(marks).every((m) => m.right);
  if (passed && joined) {
    await q.query('insert into lesson_progress (user_id, lesson_id) values ($1, $2) on conflict do nothing', [user!.id, lessonId]);
    revalidatePath('/dashboard');
  }
  return { passed, saved: passed && joined, marks };
}

/** A video lesson is finished when the student says they have watched it. */
export async function markWatched(courseCode: string, lessonId: string): Promise<{ ok: boolean; error?: string }> {
  const [user, course] = await Promise.all([currentUser(), findCourse(String(courseCode))]);
  if (!user) return { ok: false, error: 'Sign in to save your progress.' };
  if (!course || !openLessons(course).some((l) => l.id === lessonId && l.video)) return { ok: false, error: 'This lesson is not open.' };
  if (!(await enrolledCodes(user.id)).has(course.code)) return { ok: false, error: 'Join this course to save your progress.' };
  await (await db()).query('insert into lesson_progress (user_id, lesson_id) values ($1, $2) on conflict do nothing', [user.id, lessonId]);
  revalidatePath('/dashboard');
  return { ok: true };
}

/* Super admin. Each action checks the role again, because the button is not the lock. */

export async function createCodes(_: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const emails = [...new Set(String(data.get('emails') ?? '').split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))];
  const bad = emails.find((e) => !isEmail(e));
  if (bad) return { error: `"${bad.slice(0, 60)}" is not an email address.` };
  const count = emails.length || Number(data.get('count'));
  if (!Number.isInteger(count) || count < 1 || count > 500) return { error: 'Create between 1 and 500 codes at a time.' };
  const expires = field(data, 'expires', 10);
  if (expires && !/^\d{4}-\d{2}-\d{2}$/.test(expires)) return { error: 'Check the end date.' };
  const course = field(data, 'course', 10) || null;
  if (course && !(await findCourse(course))) return { error: 'We could not find that course.' };
  await (await db()).tx(async (q) => {
    for (let made = 0; made < count;) {
      const code = formatCode(Array.from({ length: 8 }, () => randomInt(CODE_SPACE)));
      const rows = await q.query(
        'insert into promo_codes (code, email, course_code, expires_on) values ($1, $2, $3, $4::text::date) on conflict do nothing returning code',
        [code, emails[made] ?? null, course, expires || null],
      );
      made += rows.length;
    }
  });
  revalidatePath('/admin/codes');
  return { note: `${count} ${count === 1 ? 'code' : 'codes'} created.` };
}

export async function toggleCode(_: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  await (await db()).query('update promo_codes set paused = not paused where code = $1 and used_by is null', [field(data, 'code', 20)]);
  revalidatePath('/admin/codes');
  return {};
}

export async function updatePerson(_: FormState, data: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const id = field(data, 'id', 40);
  if (id === admin.id) return { error: 'You cannot change your own account here.' };
  const change = field(data, 'change');
  const q = await db();
  if (change === 'suspend') {
    await q.query("update users set status = 'suspended' where id = $1", [id]);
    await q.query('delete from sessions where user_id = $1', [id]);
  } else if (change === 'restore') await q.query("update users set status = 'active' where id = $1", [id]);
  else if (change === 'student' || change === 'tutor') await q.query('update users set role = $2 where id = $1', [id, change]);
  else return { error: 'Choose what to change.' };
  revalidatePath('/admin/people');
  return {};
}

export async function setCourseStatus(_: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const course = await findCourse(field(data, 'course', 10));
  if (!course) return { error: 'We could not find that course.' };
  const open = data.get('status') === 'open';
  const problems = open ? publishProblems(course) : [];
  if (problems.length) return { error: problems.join(' ') };
  await (await db()).query('update courses set status = $2 where code = $1', [course.code, open ? 'open' : 'draft']);
  revalidatePath('/', 'layout');
  return {};
}
