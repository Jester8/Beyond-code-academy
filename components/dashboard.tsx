'use client';

import Link from 'next/link';
import { type Answers, type Course, coverVideo, duration, examNeeds, LAGOS, lagosDay, lastWeek, nextLesson, nextStep, progress, streak, suggest } from '@/lib/rules';
import { doneSet, isComplete, useSignInFirst } from '@/lib/store';
import { CodeTile, thumbnail } from './course-card';
import { Bar, DashboardShell, Stat } from './dashboard-shell';
import { FieldIcon } from './field-icon';
import { ArrowRight, Award, Book, CheckCircle, Clock, Compass, Flame, Lock, Play, Radio, User } from './icons';
import { LiveSoon } from './live-card';
import { SquareProgress } from './logo';
import { Track } from './track';

const lessonHref = (c: Course, lessonId: string) => {
  const m = c.modules.find((x) => x.lessons.some((l) => l.id === lessonId))!;
  return `/learn/${c.code}/${m.position}-${m.lessons.find((l) => l.id === lessonId)!.position}`;
};

export function Dashboard({ courses }: { courses: Course[] }) {
  const { ready, user } = useSignInFirst('/dashboard');
  if (!ready || !user) return <DashboardShell><p className="py-10 text-muted">Loading your learning</p></DashboardShell>;

  const find = (code: string) => courses.find((c) => c.code === code)!;
  const done = doneSet(user);
  const mine = user.courses.map(find).filter(Boolean);
  const tech = mine.filter((c) => c.kind === 'tech');

  // numbers for the top of the page
  const minutesOf = new Map(courses.flatMap((c) => c.modules.flatMap((m) => m.lessons.map((l) => [l.id, l.minutes] as const))));
  const learned = [...done].reduce((n, id) => n + (minutesOf.get(id) ?? 0), 0);
  const today = lagosDay(new Date());
  const perDay = new Map<string, number>();
  for (const at of Object.values(user.done)) { const day = lagosDay(new Date(at)); perDay.set(day, (perDay.get(day) ?? 0) + 1); }
  const week = lastWeek(perDay, today);
  const most = Math.max(1, ...week.map((d) => d.count));
  const weekTotal = week.reduce((n, d) => n + d.count, 0);
  const days = streak(new Set(perDay.keys()), today);

  const step = tech.map((c) => nextStep(c, c.companions.map(find), done)).find(Boolean)
    ?? mine.map((c) => { const lesson = nextLesson(c, done); return lesson && { course: c, module: c.modules.find((m) => m.lessons.includes(lesson))!, lesson }; }).find(Boolean);
  const stepCover = step && (step.lesson.video ?? coverVideo(step.course));

  return (
    <DashboardShell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: LAGOS })}</p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{done.size ? `Welcome back, ${user.first}` : `Let us begin, ${user.first}`}</h1>
        </div>
        <Link href="/courses" className="btn-quiet min-h-[44px] gap-2 px-4"><Compass className="h-5 w-5" />Find a course</Link>
      </div>

      {!isComplete(user) && (
        <Link href="/welcome?next=/dashboard" className="mt-5 flex items-center gap-4 rounded-xl border border-tangerine/40 bg-tangerine-soft p-4 font-semibold hover:border-tangerine">
          <User className="h-5 w-5 shrink-0 text-tangerine-deep" /><span className="flex-1">Finish your student record: add your phone, date of birth and state.</span><ArrowRight className="h-5 w-5 shrink-0" />
        </Link>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat icon={Book} value={mine.length} label={mine.length === 1 ? 'course joined' : 'courses joined'} tone="bg-violet-soft text-violet" />
        <Stat icon={CheckCircle} value={done.size} label={done.size === 1 ? 'lesson finished' : 'lessons finished'} tone="bg-lime-soft text-lime-deep" />
        <Stat icon={Clock} value={learned ? duration(learned) : '0 min'} label="time learned" tone="bg-tangerine-soft text-tangerine-deep" />
        <Stat icon={Flame} value={days} label={days === 1 ? 'day in a row' : 'days in a row'} tone="bg-ink text-lime" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          {!mine.length ? <Suggestions answers={user.answers} find={find} /> : step ? (
            <section aria-labelledby="next" className="overflow-hidden rounded-xl bg-ink text-white sm:grid sm:grid-cols-[minmax(0,240px)_1fr]">
              <div className="relative aspect-video bg-white/5 sm:aspect-auto">
                {stepCover && <img src={thumbnail(stepCover)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-90" />}
                <span className="absolute inset-0 grid place-items-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-white/90 text-ink"><Play className="h-6 w-6" /></span></span>
              </div>
              <div className="p-5 sm:p-6">
                <p className="text-sm font-semibold text-white/70">{done.size ? 'Continue learning' : 'Start here'}: <span className="font-code text-lime">{step.course.code}</span>, week {step.module.position}</p>
                <h2 id="next" className="mt-1 text-2xl font-extrabold leading-tight">{step.lesson.title}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-white/70">{step.lesson.video ? <Play className="h-4 w-4" /> : <Book className="h-4 w-4" />}{step.lesson.video ? `Video, ${duration(step.lesson.minutes)}` : `Reading and quiz, about ${step.lesson.minutes} minutes`}</p>
                <div className="mt-4 flex items-center gap-3"><Bar percent={progress(step.course, done).percent} className="flex-1 bg-white/15" /><span className="text-sm font-bold tabular-nums">{progress(step.course, done).percent}%</span></div>
                <Link href={lessonHref(step.course, step.lesson.id)} className="btn group mt-5 bg-lime text-ink hover:bg-white">{done.size ? 'Continue' : 'Start the lesson'}<ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" /></Link>
              </div>
            </section>
          ) : <p className="rounded-xl bg-lime-soft p-6 text-lg font-semibold">You have finished every lesson that is open. The next week appears here as soon as your tutors publish it.</p>}

          {mine.length > 0 && (
            <section id="courses" className="mt-8 scroll-mt-6" aria-labelledby="courses-h">
              <h2 id="courses-h" className="text-xl font-extrabold">My courses</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {mine.map((c) => {
                  const p = progress(c, done);
                  const lesson = nextLesson(c, done);
                  const cover = coverVideo(c);
                  return (
                    <article key={c.code} className="group relative flex gap-4 rounded-xl border border-line bg-white p-3 transition-shadow hover:shadow-md">
                      <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-ink sm:w-32">
                        {cover && <img src={thumbnail(cover)} alt="" loading="lazy" className="h-full w-full object-cover" />}
                        <CodeTile course={c} className="absolute left-1.5 top-1.5 px-1.5 py-0.5 text-xs" />
                      </div>
                      <div className="min-w-0 flex-1 py-0.5">
                        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted"><FieldIcon field={c.category} className="h-3.5 w-3.5" />{c.kind === 'tech' ? 'Skill' : 'Selling'}</p>
                        <h3 className="mt-0.5 font-extrabold leading-snug">
                          <Link href={lesson ? lessonHref(c, lesson.id) : `/courses/${c.code}`} className="after:absolute after:inset-0">{c.title}</Link>
                        </h3>
                        <div className="mt-2 flex items-center gap-2"><Bar percent={p.percent} className="flex-1" /><span className="text-xs font-bold tabular-nums">{p.percent}%</span></div>
                        <p className="mt-1 text-xs text-muted">{p.complete ? 'Finished' : `${p.finished} of ${p.total} lessons`}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {tech.map((c) => (
            <section key={c.code} className="mt-10" aria-labelledby={`plan-${c.code}`}>
              <div className="mb-4 flex items-center gap-4">
                <SquareProgress percent={progress(c, done).percent} size={56} />
                <div><h2 id={`plan-${c.code}`} className="text-xl font-extrabold">Your plan: {c.title}</h2><p className="text-sm text-muted">Week by week, the skill beside how to sell it</p></div>
              </div>
              <Track course={c} companions={c.companions.map(find)} done={done} joined />
            </section>
          ))}
        </div>

        <aside className="grid content-start gap-4" aria-label="This week">
          <section className="rounded-xl border border-line bg-white p-5" aria-labelledby="week">
            <h2 id="week" className="flex items-center gap-2 font-extrabold"><Flame className="h-5 w-5 text-tangerine" />This week</h2>
            <p className="text-sm text-muted">{weekTotal} {weekTotal === 1 ? 'lesson' : 'lessons'} in the last 7 days</p>
            <ol className="mt-4 flex h-28 items-end gap-2" aria-label="Lessons finished each day">
              {week.map((d) => (
                <li key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="sr-only">{d.label}: {d.count}</span>
                  <span aria-hidden="true" className={`w-full rounded-md ${d.count ? (d.day === today ? 'bg-lime' : 'bg-violet') : 'bg-line'}`} style={{ height: `${d.count ? Math.max(14, (d.count / most) * 100) : 6}%` }} />
                  <span aria-hidden="true" className={`text-[11px] font-bold ${d.day === today ? 'text-ink' : 'text-muted'}`}>{d.label.slice(0, 2)}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-xl border border-line bg-white p-5" aria-labelledby="live-h">
            <div className="flex items-center justify-between gap-2">
              <h2 id="live-h" className="flex items-center gap-2 font-extrabold"><Radio className="h-5 w-5 text-tangerine" />Live classes</h2>
              <Link href="/live" className="text-sm font-bold text-violet hover:underline">See all</Link>
            </div>
            <LiveSoon />
          </section>

          {tech.map((c) => {
            const needs = examNeeds(c, c.companions.map(find), done);
            return (
              <section key={c.code} className="rounded-xl border border-line bg-white p-5" aria-labelledby={`exam-${c.code}`}>
                <h2 id={`exam-${c.code}`} className="flex items-center gap-2 font-extrabold">{needs.length ? <Lock className="h-5 w-5 text-muted" /> : <Award className="h-5 w-5 text-lime-deep" />}{c.code} exam</h2>
                {needs.length ? (
                  <><p className="text-sm text-muted">Opens when these are finished:</p>
                    <ul className="mt-2 grid gap-1.5 text-sm">{needs.map((n) => <li key={n.code} className="flex justify-between gap-3"><span className="font-semibold">{n.code}</span><span className="text-muted">{n.left} {n.left === 1 ? 'lesson' : 'lessons'} left</span></li>)}</ul></>
                ) : <p className="text-sm text-muted">You are ready. Exam dates will appear here.</p>}
              </section>
            );
          })}
        </aside>
      </div>
    </DashboardShell>
  );
}

function Suggestions({ answers, find }: { answers: Answers | null; find: (code: string) => Course }) {
  if (!answers) {
    return (
      <section className="rounded-xl bg-ink p-6 text-white sm:p-8">
        <h2 className="text-2xl font-extrabold">Where to start</h2>
        <p className="mt-2 text-white/80">Answer four quick questions and we will suggest a course.</p>
        <Link href="/welcome" className="btn mt-5 bg-lime text-ink hover:bg-white">Answer the questions</Link>
      </section>
    );
  }
  return (
    <section aria-labelledby="start">
      <h2 id="start" className="text-xl font-extrabold">Suggested for you</h2>
      <p className="text-sm text-muted">Based on your answers. You can choose any course you like.</p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {suggest(answers).map(({ code, why }, i) => {
          const c = find(code);
          const cover = coverVideo(c);
          return (
            <article key={code} className={`overflow-hidden rounded-xl ${i ? 'border border-line bg-white' : 'bg-ink text-white'}`}>
              {cover && <img src={thumbnail(cover)} alt="" className="aspect-[2/1] w-full object-cover" />}
              <div className="p-5">
                <CodeTile course={c} className="text-sm" />
                <h3 className="mt-3 text-xl font-extrabold">{c.title}</h3>
                <p className={`mt-2 text-sm leading-relaxed ${i ? 'text-muted' : 'text-white/80'}`}>{why}</p>
                <Link href={`/courses/${code}`} className={i ? 'btn-quiet mt-4 min-h-[44px]' : 'btn mt-4 min-h-[44px] bg-lime text-ink hover:bg-white'}>See {code}</Link>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2"><Link href="/courses" className="link">See every course</Link><Link href="/welcome" className="link">Change my answers</Link></p>
    </section>
  );
}
