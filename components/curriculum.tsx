import Link from 'next/link';
import { canOpen, type Course, duration, lanes, type Lesson, type Module, moduleReady } from '@/lib/rules';
import { Award, Book, Calendar, ChevronDown, FileText, HelpCircle, Lock, Play } from './icons';

type Access = { enrolled: ReadonlySet<string>; preview: string | null };

function Row({ course, module, lesson, access }: { course: Course; module: Module; lesson: Lesson; access: Access }) {
  const ready = lesson.ready && moduleReady(module);
  const joined = access.enrolled.has(course.code);
  const can = ready && canOpen(course, lesson, joined);
  const Icon = lesson.video ? Play : FileText;
  const body = (
    <>
      <Icon className={`h-5 w-5 shrink-0 ${lesson.video ? 'text-violet' : 'text-tangerine-deep'}`} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold leading-snug">{lesson.title}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted">
          {lesson.video ? <span>Video{lesson.channel && `, ${lesson.channel}`}</span> : <span className="inline-flex items-center gap-1">Reading<HelpCircle className="h-3.5 w-3.5" />Quiz</span>}
          {ready && !joined && (lesson.video ? <span className="font-bold text-lime-deep">Free to watch</span> : access.preview === lesson.id && <span className="font-bold text-lime-deep">Free preview</span>)}
          {!ready && <span>Being written</span>}
        </span>
      </span>
      <span className="shrink-0 text-sm tabular-nums text-muted">{duration(lesson.minutes)}</span>
      {!can && <Lock className="h-4 w-4 shrink-0 text-muted" />}
    </>
  );
  return (
    <li>
      {can ? <Link href={`/learn/${course.code}/${module.position}-${lesson.position}`} className="-mx-2 flex items-center gap-3 rounded-md px-2 py-2.5 hover:bg-paper">{body}</Link>
        : <div className="flex items-center gap-3 py-2.5">{body}</div>}
    </li>
  );
}

function Lane({ course, module, access, side }: { course: Course; module: Module; access: Access; side: 'learn' | 'sell' }) {
  return (
    <div>
      <p className={`flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide ${side === 'learn' ? 'text-violet' : 'text-tangerine-deep'}`}>
        <span className={`h-2 w-2 rounded-full ${side === 'learn' ? 'bg-violet' : 'bg-tangerine'}`} />
        {side === 'learn' ? 'Learn the skill' : 'Learn how to sell it'} <span className="font-code normal-case">{course.code}</span>
      </p>
      <p className="mt-1 font-bold leading-snug">{module.title}</p>
      <ul className="mt-1 divide-y divide-line">{module.lessons.map((l) => <Row key={l.id} course={course} module={module} lesson={l} access={access} />)}</ul>
    </div>
  );
}

const minutesOf = (...ms: (Module | undefined)[]) => ms.flatMap((m) => m?.lessons ?? []).reduce((n, l) => n + l.minutes, 0);
const countOf = (...ms: (Module | undefined)[]) => ms.reduce((n, m) => n + (m?.lessons.length ?? 0), 0);

/** The full curriculum: every week opens to show its lessons, the skill beside how to sell it. */
export function Curriculum({ course, companions, access }: { course: Course; companions: Course[]; access: Access }) {
  const weeks = course.kind === 'tech'
    ? lanes(course, companions)
    : course.modules.map((m) => ({ week: m.position, learn: m, sell: undefined }));
  const all = [course, ...(course.kind === 'tech' ? companions : [])].flatMap((c) => c.modules.flatMap((m) => m.lessons));
  const stats = [
    [Calendar, `${course.weeks} weeks`],
    [Book, `${all.length} lessons`],
    [Play, `${all.filter((l) => l.video).length} videos, ${duration(all.reduce((n, l) => n + l.minutes, 0))}`],
    [HelpCircle, `${all.filter((l) => !l.video).length} quizzes`],
  ] as const;

  if (!weeks.length) return <p className="sheet p-6 text-muted">The curriculum is being written. It will appear here before the course opens.</p>;
  return (
    <div>
      <ul className="mb-5 flex flex-wrap gap-2">
        {stats.map(([Icon, text]) => <li key={text} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm font-semibold"><Icon className="h-4 w-4 text-violet" />{text}</li>)}
      </ul>
      <ol className="grid gap-3">
        {weeks.map(({ week, learn, sell }) => (
          <li key={week}>
            <details open={week === 1} className="group rounded-xl border border-line bg-white open:shadow-sm">
              <summary className="flex cursor-pointer list-none items-center gap-4 p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-violet-soft text-center text-violet"><span className="leading-none"><span className="block text-[10px] font-bold uppercase">Week</span><span className="block text-lg font-extrabold">{week}</span></span></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold leading-snug">{learn?.title ?? sell?.module.title}</span>
                  <span className="block text-sm text-muted">
                    {countOf(learn, sell?.module)} lessons, {duration(minutesOf(learn, sell?.module))}
                    {sell && learn && <> · Plus selling: {sell.module.title}</>}
                  </span>
                </span>
                <ChevronDown className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <div className="grid gap-5 border-t border-line px-4 pb-4 pt-4 sm:px-5 md:grid-cols-2">
                {learn && <Lane course={course} module={learn} access={access} side="learn" />}
                {sell && <Lane course={sell.course} module={sell.module} access={access} side="sell" />}
              </div>
            </details>
          </li>
        ))}
        {course.kind === 'tech' && (
          <li className="flex items-center gap-4 rounded-xl bg-ink p-4 text-white sm:p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-lime text-ink"><Award className="h-6 w-6" /></span>
            <span><span className="block text-sm font-bold text-white/70">Week {course.weeks}</span><span className="block font-extrabold">Exam, then a real project, presented as if to a paying client</span></span>
          </li>
        )}
      </ol>
    </div>
  );
}
