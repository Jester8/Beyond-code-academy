'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { previewLesson, type Course } from '@/lib/rules';
import { joinCourse, joinedSet, joinWaitingList, useAcademy } from '@/lib/store';
import { ActionForm, type FormState } from './action-form';
import { Curriculum } from './curriculum';

/** The top of the course page's side panel: join, join with a code, or join the waiting list. */
export function JoinBox({ course, cohort }: { course: Course; cohort: string }) {
  const { ready, user } = useAcademy();
  const router = useRouter();
  if (!ready) return <div className="h-36" aria-hidden="true" />;
  const here = `/courses/${course.code}`;
  const signUp = (label: string) => <Link href={`/sign-up?next=${here}`} className="btn mt-5 w-full">{label}</Link>;

  const join = async (_: FormState, data: FormData): Promise<FormState> => {
    const error = joinCourse(course, String(data.get('promo') ?? ''));
    if (error) return { error };
    router.push('/dashboard');
    return {};
  };
  const wait = async (): Promise<FormState> => {
    joinWaitingList(course.code);
    return { note: 'You are on the waiting list. It is saved on this device.' };
  };
  const waiting = user?.waiting.includes(course.code);
  const waitForm = waiting ? <p className="mt-4 text-sm font-semibold text-lime-deep">You are on the waiting list.</p> : null;

  if (user?.courses.includes(course.code)) {
    return (
      <>
        <p className="text-xl font-extrabold">You have joined this course</p>
        <Link href="/dashboard" className="btn mt-5 w-full">Go to my learning</Link>
      </>
    );
  }
  if (course.status !== 'open') {
    return (
      <>
        <p className="text-xl font-extrabold">Being prepared</p>
        <p className="mt-2 text-muted">Join the waiting list to save your interest.</p>
        {!user ? signUp('Create an account to join the list') : waitForm ?? <ActionForm action={wait} submit="Join the waiting list" />}
      </>
    );
  }
  if (course.free) {
    return (
      <>
        <p className="text-3xl font-extrabold">Free</p>
        <p className="mt-2 text-muted">Start now and learn at your own pace.</p>
        {user ? <ActionForm action={join} submit={`Join ${course.code}`} /> : signUp('Create an account to join')}
      </>
    );
  }
  return (
    <>
      <p className="text-3xl font-extrabold">₦0 with a code</p>
      <p className="mt-2 text-muted">{cohort} is free for people who attend Beyond Code 2027. Your code is sent to the email you registered with.</p>
      {user ? (
        <>
          <ActionForm action={join} submit="Join with my code" className="mt-5">
            <label className="label" htmlFor="promo">Promo code</label>
            <input id="promo" name="promo" className="field font-code text-lg uppercase tracking-wide" placeholder="BC27-XXXX-XXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={40} required />
          </ActionForm>
          <div className="mt-6 border-t border-line pt-4">
            <p className="text-sm text-muted">No code? Save your interest for the next places.</p>
            {waitForm ?? <ActionForm action={wait} submit="Join the waiting list" quiet />}
          </div>
        </>
      ) : signUp('Create an account to join')}
    </>
  );
}

/** The week-by-week outline. Lessons open once the student has joined; the first one is open to everyone. */
export function CourseSyllabus({ course, companions }: { course: Course; companions: Course[] }) {
  const { user } = useAcademy();
  const enrolled = joinedSet(user);
  const preview = previewLesson(course);
  const joined = enrolled.has(course.code);
  return (
    <>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="curriculum" className="text-2xl font-extrabold">Curriculum</h2>
        {!joined && course.status === 'open' && preview && <Link href={`/learn/${course.code}/1-1`} className="link">Try the first lesson free</Link>}
      </div>
      <Curriculum course={course} companions={companions} access={{ enrolled, preview: preview?.id ?? null }} />
    </>
  );
}
