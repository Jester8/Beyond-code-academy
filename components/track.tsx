import Link from 'next/link';
import { type Course, type Done, lanes, type Module, moduleReady } from '@/lib/rules';

const lessonHref = (course: string, m: Module, done: Done) =>
  `/learn/${course}/${m.position}-${(m.lessons.find((l) => !done.has(l.id)) ?? m.lessons[0]).position}`;

function Cell({ course, module, side, done, joined }: { course: Course; module: Module; side: 'learn' | 'sell'; done: Done; joined: boolean }) {
  const ready = moduleReady(module);
  const finished = module.lessons.filter((l) => done.has(l.id)).length;
  const body = (
    <>
      <span className="flex items-baseline justify-between gap-3">
        <span className={`font-code text-sm font-bold ${side === 'learn' ? 'text-violet' : 'text-tangerine-deep'}`}>{course.code}</span>
        <span className="text-xs font-semibold text-muted">
          {joined ? (ready ? `${finished} of ${module.lessons.length} done` : 'Opens soon') : `${module.lessons.length} ${module.lessons.length === 1 ? 'lesson' : 'lessons'}`}
        </span>
      </span>
      <span className="mt-1 block font-bold leading-snug">{module.title}</span>
      {joined && ready && (
        <span className="mt-3 flex gap-1.5" aria-hidden="true">
          {module.lessons.map((l) => <span key={l.id} className={`h-2 w-7 ${done.has(l.id) ? 'bg-lime' : 'bg-line'}`} />)}
        </span>
      )}
    </>
  );
  const look = `block h-full rounded-md border-l-[6px] bg-white p-4 ${side === 'learn' ? 'border-violet' : 'border-tangerine'}`;
  return joined && ready
    ? <Link href={lessonHref(course.code, module, done)} className={`${look} transition-shadow hover:shadow-[0_8px_30px_rgba(11,10,18,0.12)]`}>{body}</Link>
    : <div className={`${look} ${joined ? 'opacity-70' : ''}`}>{body}</div>;
}

/** The Academy's signature: the skill and how to sell it, side by side, week by week. */
export function Track({ course, companions, done = new Set(), joined = false }: { course: Course; companions: Course[]; done?: Done; joined?: boolean }) {
  return (
    <div>
      <div className="hidden grid-cols-[64px_1fr_1fr] gap-3 pb-3 text-sm font-extrabold md:grid" aria-hidden="true">
        <span />
        <span className="text-violet">Learn the skill</span>
        <span className="text-tangerine-deep">Learn how to sell it</span>
      </div>
      <ol className="grid gap-3">
        {lanes(course, companions).map(({ week, learn, sell }) => (
          <li key={week} className="grid gap-2 md:grid-cols-[64px_1fr_1fr] md:gap-3">
            <p className="text-sm font-bold text-muted md:pt-4">Week {week}</p>
            {learn ? <Cell course={course} module={learn} side="learn" done={done} joined={joined} /> : <span />}
            {sell ? <Cell course={sell.course} module={sell.module} side="sell" done={done} joined={joined} /> : <span />}
          </li>
        ))}
        <li className="grid gap-2 md:grid-cols-[64px_1fr] md:gap-3">
          <p className="text-sm font-bold text-muted md:pt-4">Week {course.weeks}</p>
          <div className="rounded-md bg-ink p-4 font-bold text-white">Exam, then a real project, presented as if to a paying client</div>
        </li>
      </ol>
    </div>
  );
}
