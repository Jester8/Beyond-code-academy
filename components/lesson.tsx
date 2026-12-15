'use client';

import Link from 'next/link';
import type { Question } from '@/lib/courses';
import { canOpen, type Course, duration, moduleReady, nextStep } from '@/lib/rules';
import { doneSet, joinedSet, useAcademy } from '@/lib/store';
import { CodeTile } from './course-card';
import { Lock } from './icons';
import { Quiz } from './quiz';
import { MarkWatched } from './video-lesson';

const link = (c: string, w: number, l: number) => `/learn/${c}/${w}-${l}`;

function useAccess(course: Course) {
  const { ready, user } = useAcademy();
  const joined = joinedSet(user);
  return { ready, user, joined, done: doneSet(user), open: joined.has(course.code) };
}

export function LessonOutline({ course, lessonId }: { course: Course; lessonId: string }) {
  const { open, done } = useAccess(course);
  const outline = (
    <ol className="grid gap-5">
      {course.modules.map((m) => (
        <li key={m.id}>
          <p className="text-sm font-extrabold">Week {m.position}: {m.title}</p>
          {moduleReady(m) ? (
            <ul className="mt-1.5">
              {m.lessons.map((l) => {
                const here = l.id === lessonId;
                const row = `flex min-h-[44px] items-center gap-3 rounded-md px-2 py-1.5 text-[15px] ${here ? 'bg-violet-soft font-bold' : ''}`;
                const box = <span aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 border-[3px] ${done.has(l.id) ? 'border-lime bg-lime' : here ? 'border-violet' : 'border-line'}`} />;
                const label = <span>{l.title}{l.video && <span className="ml-1.5 text-xs font-semibold text-muted">{duration(l.minutes)} video</span>}{done.has(l.id) && <span className="sr-only"> (finished)</span>}</span>;
                return <li key={l.id}>{canOpen(course, l, open) ? <Link href={link(course.code, m.position, l.position)} aria-current={here ? 'page' : undefined} className={`${row} hover:bg-violet-soft`}>{box}{label}</Link> : <span className={`${row} text-muted`}>{box}{label}</span>}</li>;
              })}
            </ul>
          ) : <p className="mt-0.5 text-sm text-muted">Opens when its lessons are ready</p>}
        </li>
      ))}
    </ol>
  );
  return (
    <>
      <details className="sheet p-4 lg:hidden"><summary className="min-h-[28px] cursor-pointer font-bold">{course.title}: all weeks</summary><div className="mt-4">{outline}</div></details>
      <div className="hidden lg:block"><Link href={open ? '/dashboard' : `/courses/${course.code}`}><CodeTile course={course} /></Link><p className="mb-6 mt-3 text-lg font-extrabold leading-tight">{course.title}</p>{outline}</div>
    </>
  );
}

const findLesson = (course: Course, lessonId: string) => course.modules.flatMap((m) => m.lessons).find((l) => l.id === lessonId)!;

/** Videos are open to everyone. Readings after the free first one open once the student has joined the course on this device. */
export function LessonGate({ course, lessonId, children }: { course: Course; lessonId: string; children: React.ReactNode }) {
  const { ready, open } = useAccess(course);
  if (canOpen(course, findLesson(course, lessonId), open)) return <>{children}</>;
  if (!ready) return <div className="mt-8 aspect-video w-full rounded-lg bg-line/60" aria-hidden="true" />;
  return (
    <section className="sheet mt-8 p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-xl font-extrabold"><Lock className="h-5 w-5 text-muted" />Join {course.code} to open this lesson</h2>
      <p className="mt-2 text-muted">Every video is free to watch. Join the course to open the readings and quizzes and save your progress.</p>
      <Link href={`/courses/${course.code}`} className="btn mt-5">See the course</Link>
    </section>
  );
}

/** The quiz, or the "I have watched it" button, and where to go next. */
export function LessonCheck({ course, related, lessonId, questions }: { course: Course; related: Course[]; lessonId: string; questions: Question[] }) {
  const { ready, user, joined, done, open } = useAccess(course);
  const module = course.modules.find((m) => m.lessons.some((l) => l.id === lessonId))!;
  const lesson = module.lessons.find((l) => l.id === lessonId)!;
  if (!ready || !canOpen(course, lesson, open)) return null;

  // after this lesson: the next one in this week, then whatever the two-lane plan says comes next
  let next = { href: '/dashboard', label: 'Back to my learning' };
  const after = module.lessons.find((l) => l.position > lesson.position);
  if (!open) next = { href: `/courses/${course.code}`, label: 'Join this course' };
  else if (after) next = { href: link(course.code, module.position, after.position), label: `Next: ${after.title}` };
  else {
    const all = [course, ...related];
    const main = all.find((c) => c.kind === 'tech' && joined.has(c.code) && (c.code === course.code || c.companions.includes(course.code))) ?? course;
    const step = nextStep(main, main.companions.map((code) => all.find((c) => c.code === code)!).filter(Boolean), new Set([...done, lesson.id]));
    if (step) next = { href: link(step.course.code, step.module.position, step.lesson.position), label: step.course.code === course.code ? `Next: ${step.lesson.title}` : `Now ${step.course.code}: ${step.lesson.title}` };
  }

  return questions.length > 0
    ? <Quiz key={lesson.id} course={course.code} lesson={lesson.id} questions={questions} done={done.has(lesson.id)} joined={open} signedIn={!!user} next={next} />
    : <MarkWatched key={lesson.id} course={course.code} lesson={lesson.id} done={done.has(lesson.id)} minutes={lesson.minutes} joined={open} signedIn={!!user} next={next} />;
}
