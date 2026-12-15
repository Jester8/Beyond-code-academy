'use client';

/**
 * Accounts and progress, saved in the student's own browser (localStorage). There is no server:
 * nothing here leaves the device, and progress does not follow a student to another phone or laptop.
 */
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { type Answers, cleanCode, type Course, type Details, detailsProblem, isEmail, isPromoCode } from './rules.ts';

const KEY = 'beyond-code-academy:v1';
const CHANGED = 'beyond-code-academy:changed';

export type Account = Details & {
  email: string;
  first: string;
  last: string;
  password: string; // a SHA-256 hash, never the password itself
  answers: Answers | null;
  courses: string[]; // joined, in the order they were joined
  waiting: string[];
  codes: string[]; // promo codes already used on this device
  done: Record<string, string>; // lesson id -> when it was finished (ISO time)
  seats: string[]; // live class ids
  created: string;
};
type Saved = { accounts: Record<string, Account>; current: string | null };
const EMPTY: Saved = { accounts: {}, current: null };

let raw: string | null | undefined;
let saved: Saved = EMPTY;
function read(): Saved {
  let now: string | null = null;
  try { now = localStorage.getItem(KEY); } catch { /* storage blocked: act as signed out */ }
  if (now !== raw) {
    raw = now;
    try { saved = now ? { ...EMPTY, ...JSON.parse(now) } : EMPTY; } catch { saved = EMPTY; }
  }
  return saved;
}
function write(next: Saved) {
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(CHANGED));
}
function subscribe(changed: () => void) {
  window.addEventListener('storage', changed);
  window.addEventListener(CHANGED, changed);
  return () => { window.removeEventListener('storage', changed); window.removeEventListener(CHANGED, changed); };
}

/** `ready` is false on the server and during the first paint, before the browser's storage is read. */
export function useAcademy() {
  const s = useSyncExternalStore(subscribe, read, () => null);
  const user = s?.current ? s.accounts[s.current] ?? null : null;
  return { ready: s !== null, user };
}

/** For pages that need an account: people who arrive signed out go to sign in. Signing out here is left to the header. */
export function useSignInFirst(next: string) {
  const { ready, user } = useAcademy();
  const router = useRouter();
  const checked = useRef(false);
  useEffect(() => {
    if (!ready || checked.current) return;
    checked.current = true;
    if (!user) router.replace(`/sign-in?next=${encodeURIComponent(next)}`);
  }, [ready, user, router, next]);
  return { ready, user };
}

export const fullName = (a: Pick<Account, 'first' | 'last'>) => `${a.first} ${a.last}`.trim();
export const isComplete = (a: Account) => !detailsProblem(a);
export const doneSet = (a: Account | null): ReadonlySet<string> => new Set(a ? Object.keys(a.done) : []);
export const joinedSet = (a: Account | null): ReadonlySet<string> => new Set(a?.courses ?? []);

function update(change: (a: Account) => Account) {
  const s = read();
  const a = s.current ? s.accounts[s.current] : null;
  if (!a) return false;
  write({ ...s, accounts: { ...s.accounts, [a.email]: change(a) } });
  return true;
}

async function hash(email: string, password: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`beyond-code-academy:${email}:${password}`));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* Accounts */

export type SignUp = Details & { first: string; last: string; email: string; password: string };
export async function signUp(input: SignUp): Promise<string | null> {
  const first = input.first.trim().slice(0, 40);
  const last = input.last.trim().slice(0, 40);
  const email = input.email.trim().toLowerCase();
  if (!first || !last) return 'Enter your first and last name as you want them on your certificate.';
  if (!isEmail(email)) return 'Check your email address. It should look like name@example.com.';
  const details = { phone: input.phone.trim(), dob: input.dob, gender: input.gender, location: input.location };
  const problem = detailsProblem(details);
  if (problem) return problem;
  if (input.password.length < 8) return 'Use at least 8 characters for your password.';
  if (input.password.length > 200) return 'Use a password shorter than 200 characters.';
  const s = read();
  if (s.accounts[email]) return 'An account on this device already uses this email. Sign in instead.';
  const account: Account = {
    ...details, email, first, last, password: await hash(email, input.password),
    answers: null, courses: [], waiting: [], codes: [], done: {}, seats: [], created: new Date().toISOString(),
  };
  write({ accounts: { ...s.accounts, [email]: account }, current: email });
  return null;
}

export async function signIn(emailInput: string, password: string): Promise<string | null> {
  const email = emailInput.trim().toLowerCase();
  const s = read();
  const a = s.accounts[email];
  if (!a || a.password !== (await hash(email, password.slice(0, 200)))) {
    return a ? 'That email and password do not match.' : 'There is no account with this email on this device. Create one, or sign in on the device you used before.';
  }
  write({ ...s, current: email });
  return null;
}

export function signOut() {
  write({ ...read(), current: null });
}

export function saveDetails(details: Details): string | null {
  const clean = { phone: details.phone.trim(), dob: details.dob, gender: details.gender, location: details.location };
  const problem = detailsProblem(clean);
  if (problem) return problem;
  return update((a) => ({ ...a, ...clean })) ? null : 'Sign in again to save your details.';
}

export function saveAnswers(answers: Answers) {
  return update((a) => ({ ...a, answers }));
}

/* Learning */

/** Join a course and the marketing and sales courses that come with it. */
export function joinCourse(course: Course, codeInput = ''): string | null {
  const s = read();
  const a = s.current ? s.accounts[s.current] : null;
  if (!a) return 'Sign in to join this course.';
  if (course.status !== 'open') return 'This course is not open yet.';
  if (a.courses.includes(course.code)) return null;
  let code: string | null = null;
  if (!course.free) {
    code = cleanCode(codeInput);
    if (!code) return 'Enter your promo code to join.';
    if (!isPromoCode(code)) return 'We do not recognise that code. Check it against your email and try again.';
    if (a.codes.includes(code)) return 'You have already used this code for another course.';
  }
  const courses = [...new Set([...a.courses, course.code, ...course.companions])];
  update((x) => ({ ...x, courses, codes: code ? [...x.codes, code] : x.codes, waiting: x.waiting.filter((c) => c !== course.code) }));
  return null;
}

export function joinWaitingList(code: string) {
  return update((a) => ({ ...a, waiting: [...new Set([...a.waiting, code])] }));
}

export function finishLesson(lessonId: string) {
  return update((a) => (a.done[lessonId] ? a : { ...a, done: { ...a.done, [lessonId]: new Date().toISOString() } }));
}

/* Live classes */

export const saveSeat = (id: string) => update((a) => ({ ...a, seats: [...new Set([...a.seats, id])] }));
export const leaveSeat = (id: string) => update((a) => ({ ...a, seats: a.seats.filter((x) => x !== id) }));
