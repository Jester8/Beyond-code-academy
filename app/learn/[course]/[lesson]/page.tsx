import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LessonCheck, LessonGate, LessonOutline } from '@/components/lesson';
import { Prose } from '@/components/prose';
import { VideoPlayer } from '@/components/video-lesson';
import { ALL_COURSES, companionsOf, findCourse, lessonText } from '@/lib/courses';
import { type Course, duration, moduleReady, openLessons, previewLesson } from '@/lib/rules';

type Params = { course: string; lesson: string };
type Props = { params: Promise<Params> };

export const dynamicParams = false;
export const generateStaticParams = (): Params[] =>
  ALL_COURSES.flatMap((c) => c.modules.filter(moduleReady).flatMap((m) => m.lessons.map((l) => ({ course: c.code, lesson: `${m.position}-${l.position}` }))));

async function locate({ params }: Props) {
  const { course: code, lesson: place } = await params;
  const course = findCourse(code);
  const [week, number] = place.split('-').map(Number);
  const module = course?.modules.find((m) => m.position === week);
  const lesson = module?.lessons.find((l) => l.position === number);
  return course && module && lesson && moduleReady(module) ? { course, module, lesson } : null;
}

/** The courses that decide what comes after this lesson: the tech courses it belongs to, and their selling courses. */
function relatedTo(course: Course) {
  const mains = course.kind === 'tech' ? [course] : ALL_COURSES.filter((c) => c.kind === 'tech' && c.companions.includes(course.code));
  const all = new Map(mains.flatMap((c) => [c, ...companionsOf(c)]).map((c) => [c.code, c]));
  all.delete(course.code);
  return [...all.values()];
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const at = await locate(props);
  return at ? { title: `${at.lesson.title} (${at.course.code})` } : {};
}

export default async function LessonPage(props: Props) {
  const at = await locate(props);
  if (!at) notFound();
  const { course, module, lesson } = at;
  const text = lessonText(lesson.id);
  if (!text) notFound();
  const preview = previewLesson(course)?.id === lesson.id;

  return (
    <div className="wrap grid gap-8 py-8 lg:grid-cols-[290px_1fr] lg:gap-14 lg:py-12">
      <nav aria-label="Course outline"><LessonOutline course={course} lessonId={lesson.id} /></nav>
      <article className="min-w-0 max-w-[860px]">
        <p className="font-semibold text-muted">Week {module.position}, lesson {module.lessons.indexOf(lesson) + 1} of {module.lessons.length}. {text.video ? `Video, ${duration(lesson.minutes)}.` : `About ${lesson.minutes} minutes.`}</p>
        <h1 className="mt-2 text-4xl font-extrabold leading-[1.08] sm:text-5xl">{lesson.title}</h1>
        <LessonGate course={course} lessonId={lesson.id}>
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
        </LessonGate>
        <LessonCheck course={course} related={relatedTo(course)} lessonId={lesson.id} questions={text.questions} />
        {preview && text.questions.length > 0 && openLessons(course).length > 1 && <p className="mt-6 text-muted">This is the free first lesson. <Link href={`/courses/${course.code}`} className="link">See the full course</Link></p>}
      </article>
    </div>
  );
}
