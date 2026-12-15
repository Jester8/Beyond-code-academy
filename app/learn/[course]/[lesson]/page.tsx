import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { CodeTile } from '@/components/course-card';
import { Prose } from '@/components/prose';
import { Quiz } from '@/components/quiz';
import { MarkWatched, VideoPlayer } from '@/components/video-lesson';
import { doneLessons, enrolledCodes, findCourse, loadCourses, loadLesson } from '@/lib/learning';
import { duration, moduleReady, nextStep, openLessons, previewLesson } from '@/lib/rules';
import { currentUser } from '@/lib/session';

type Props = { params: Promise<{ course: string; lesson: string }> };

async function locate({ params }: Props) {
  const { course: code, lesson: place } = await params;
  const course = await findCourse(code);
  const [week, number] = place.split('-').map(Number);
  const module = course?.modules.find((m) => m.position === week);
  const lesson = module?.lessons.find((l) => l.position === number);
  return course && module && lesson && moduleReady(module) ? { course, module, lesson } : null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const at = await locate(props);
  return at ? { title: `${at.lesson.title} (${at.course.code})` } : {};
}

export default async function LessonPage(props: Props) {
  const at = await locate(props);
  if (!at) notFound();
  const { course, module, lesson } = at;
  const user = await currentUser();
  const joined = user ? (await enrolledCodes(user.id)).has(course.code) : false;
  const staff = user !== null && user.role !== 'student';
  const preview = previewLesson(course)?.id === lesson.id;
  if (!joined && !staff && !preview) redirect(`/courses/${course.code}`);

  const [text, done] = await Promise.all([loadLesson(lesson.id), user ? doneLessons(user.id) : new Set<string>()]);
  if (!text) notFound();

  // after this lesson: the next one in this week, then whatever the two-lane plan says comes next
  const link = (c: string, w: number, l: number) => `/learn/${c}/${w}-${l}`;
  const after = module.lessons.find((l) => l.position > lesson.position);
  let next = { href: '/dashboard', label: 'Back to my learning' };
  if (!joined && !staff) next = { href: `/courses/${course.code}`, label: 'Join this course' };
  else if (after) next = { href: link(course.code, module.position, after.position), label: `Next: ${after.title}` };
  else if (joined) {
    const [courses, enrolled] = [await loadCourses(), await enrolledCodes(user!.id)];
    const main = courses.find((c) => c.kind === 'tech' && enrolled.has(c.code) && (c.code === course.code || c.companions.includes(course.code))) ?? course;
    const step = nextStep(main, main.companions.map((code) => courses.find((c) => c.code === code)!), new Set([...done, lesson.id]));
    if (step) next = { href: link(step.course.code, step.module.position, step.lesson.position), label: step.course.code === course.code ? `Next: ${step.lesson.title}` : `Now ${step.course.code}: ${step.lesson.title}` };
  }

  const outline = (
    <ol className="grid gap-5">
      {course.modules.map((m) => (
        <li key={m.id}>
          <p className="text-sm font-extrabold">Week {m.position}: {m.title}</p>
          {moduleReady(m) ? (
            <ul className="mt-1.5">
              {m.lessons.map((l) => {
                const here = l.id === lesson.id;
                const can = joined || staff || previewLesson(course)?.id === l.id;
                const row = `flex min-h-[44px] items-center gap-3 rounded-md px-2 py-1.5 text-[15px] ${here ? 'bg-violet-soft font-bold' : ''}`;
                const box = <span aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 border-[3px] ${done.has(l.id) ? 'border-lime bg-lime' : here ? 'border-violet' : 'border-line'}`} />;
                const label = <span>{l.title}{l.video && <span className="ml-1.5 text-xs font-semibold text-muted">{duration(l.minutes)} video</span>}{done.has(l.id) && <span className="sr-only"> (finished)</span>}</span>;
                return <li key={l.id}>{can ? <Link href={link(course.code, m.position, l.position)} aria-current={here ? 'page' : undefined} className={`${row} hover:bg-violet-soft`}>{box}{label}</Link> : <span className={`${row} text-muted`}>{box}{label}</span>}</li>;
              })}
            </ul>
          ) : <p className="mt-0.5 text-sm text-muted">Opens when its lessons are ready</p>}
        </li>
      ))}
    </ol>
  );

  return (
    <div className="wrap grid gap-8 py-8 lg:grid-cols-[290px_1fr] lg:gap-14 lg:py-12">
      <nav aria-label="Course outline">
        <details className="sheet p-4 lg:hidden"><summary className="min-h-[28px] cursor-pointer font-bold">{course.title}: all weeks</summary><div className="mt-4">{outline}</div></details>
        <div className="hidden lg:block"><Link href={joined ? '/dashboard' : `/courses/${course.code}`}><CodeTile course={course} /></Link><p className="mb-6 mt-3 text-lg font-extrabold leading-tight">{course.title}</p>{outline}</div>
      </nav>
      <article className="min-w-0 max-w-[860px]">
        <p className="font-semibold text-muted">Week {module.position}, lesson {module.lessons.indexOf(lesson) + 1} of {module.lessons.length}. {text.video ? `Video, ${duration(lesson.minutes)}.` : `About ${lesson.minutes} minutes.`}</p>
        <h1 className="mt-2 text-4xl font-extrabold leading-[1.08] sm:text-5xl">{lesson.title}</h1>
        {text.video && (
          <div className="mt-8">
            <VideoPlayer id={text.video.id} title={text.video.title} />
            <p className="mt-3 text-[15px] text-muted">
              From <strong className="text-ink">{text.video.channel}</strong> on YouTube: “{text.video.title}”.{' '}
              <a href={`https://www.youtube.com/watch?v=${text.video.id}`} target="_blank" rel="noopener noreferrer" className="link">Watch on YouTube<span className="sr-only"> (opens in a new tab)</span></a>
            </p>
          </div>
        )}
        {text.body && <div className="mt-8"><Prose text={text.body} /></div>}
        {text.questions.length > 0
          ? <Quiz key={lesson.id} course={course.code} lesson={lesson.id} questions={text.questions} done={done.has(lesson.id)} signedIn={user !== null} next={next} />
          : <MarkWatched key={lesson.id} course={course.code} lesson={lesson.id} done={done.has(lesson.id)} minutes={lesson.minutes} joined={joined} signedIn={user !== null} next={next} />}
        {!joined && !staff && text.questions.length > 0 && openLessons(course).length > 1 && <p className="mt-6 text-muted">This is the free first lesson. <Link href={`/courses/${course.code}`} className="link">See the full course</Link></p>}
      </article>
    </div>
  );
}
