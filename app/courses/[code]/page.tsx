import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CodeTile, thumbnail } from '@/components/course-card';
import { CourseSyllabus, JoinBox } from '@/components/course-join';
import { FieldIcon } from '@/components/field-icon';
import { Award, Calendar, CheckCircle, HelpCircle, Megaphone, Play, Radio, Target } from '@/components/icons';
import { CourseLive } from '@/components/live-card';
import { ALL_COURSES, COHORT, companionsOf, findCourse } from '@/lib/courses';
import { weeklyFor } from '@/lib/live';
import { channels, coverVideo, duration, totalMinutes } from '@/lib/rules';

type Props = { params: Promise<{ code: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => ALL_COURSES.map((c) => ({ code: c.code }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = findCourse((await params).code);
  return course ? { title: `${course.title} (${course.code})`, description: course.summary } : {};
}

export default async function CoursePage({ params }: Props) {
  const course = findCourse((await params).code);
  if (!course) notFound();
  const companions = companionsOf(course);
  const videos = course.modules.flatMap((m) => m.lessons).filter((l) => l.video);
  const cover = coverVideo(course);
  const weekly = weeklyFor(course.code).length;

  return (
    <div className="wrap grid gap-10 py-10 sm:py-14 lg:grid-cols-[1fr_360px] lg:gap-14">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3"><CodeTile course={course} /><span className="inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-muted"><FieldIcon field={course.category} className="h-4 w-4 text-violet" />{course.category}</span></div>
        <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">{course.title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{course.summary}</p>
        {videos.length > 0 && (
          <p className="mt-3 text-[15px] text-muted">{videos.length} {videos.length === 1 ? 'video' : 'videos'}, {duration(totalMinutes(course))} in all. Videos by {channels(course).join(', ')}, shown from YouTube.</p>
        )}
        <h2 className="mt-10 text-2xl font-extrabold">What you will be able to do</h2>
        <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {course.outcomes.map((o) => <li key={o} className="flex gap-3 font-semibold"><CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-lime-deep" />{o}</li>)}
        </ul>
        <h2 className="mt-10 text-2xl font-extrabold">How you will learn</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {([
            [Play, 'Videos from trusted teachers', 'Watch at your own pace, on any device.'],
            [HelpCircle, 'Short readings with quizzes', 'Check what you learned before you move on.'],
            [Radio, 'Live classes with tutors', 'Ask questions and build along in real time.'],
            [Megaphone, 'Marketing and sales, every week', companions.length ? `With ${companions.map((c) => c.code).join(' and ')}, so you can earn from the skill.` : 'So you can earn from what you learn.'],
            [Target, 'A real project', 'Built for a real brief and presented as if to a client.'],
            [Award, 'An exam and a certificate', 'Opens when the skill and selling lanes are both done.'],
          ] as const).map(([Icon, title, text]) => (
            <li key={title} className="flex gap-3 rounded-xl border border-line bg-white p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-violet-soft text-violet"><Icon className="h-5 w-5" /></span>
              <span><span className="block font-bold">{title}</span><span className="block text-sm text-muted">{text}</span></span>
            </li>
          ))}
        </ul>
      </div>

      <aside className="lg:row-span-3" aria-label="Join this course">
        <div className="sheet overflow-hidden lg:sticky lg:top-6">
          {cover && <img src={thumbnail(cover)} alt="" className="aspect-video w-full object-cover" />}
          <div className="p-6">
            <JoinBox course={course} cohort={COHORT.name} />
            <dl className="mt-6 grid gap-2 border-t border-line pt-5 text-[15px]">
              <div className="flex justify-between gap-4"><dt className="flex items-center gap-2 text-muted"><Calendar className="h-4 w-4" />Length</dt><dd className="font-bold">{course.weeks} weeks</dd></div>
              <div className="flex justify-between gap-4"><dt className="flex items-center gap-2 text-muted"><Target className="h-4 w-4" />Level</dt><dd className="font-bold">Beginner</dd></div>
              {videos.length > 0 && <div className="flex justify-between gap-4"><dt className="flex items-center gap-2 text-muted"><Play className="h-4 w-4" />Video</dt><dd className="font-bold">{duration(totalMinutes(course))}</dd></div>}
              <div className="flex justify-between gap-4"><dt className="flex items-center gap-2 text-muted"><Radio className="h-4 w-4" />Live classes</dt><dd className="font-bold">{weekly ? `${weekly} a week` : 'Open classes weekly'}</dd></div>
              {companions.length > 0 && <div className="flex justify-between gap-4"><dt className="text-muted">Comes with</dt><dd className="text-right font-bold">{companions.map((c) => c.title).join(', ')}</dd></div>}
            </dl>
          </div>
        </div>
      </aside>

      <section className="min-w-0" aria-labelledby="curriculum">
        <CourseSyllabus course={course} companions={companions} />
      </section>

      <section className="min-w-0" aria-labelledby="live">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="live" className="flex items-center gap-2 text-2xl font-extrabold"><Radio className="h-6 w-6 text-tangerine" />Live classes</h2>
          <Link href="/live" className="link">See every live class</Link>
        </div>
        <CourseLive course={course.code} />
      </section>
    </div>
  );
}
