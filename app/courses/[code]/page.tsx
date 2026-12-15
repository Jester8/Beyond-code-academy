import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { join, joinWaitingList } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { CodeTile, thumbnail } from '@/components/course-card';
import { Curriculum } from '@/components/curriculum';
import { FieldIcon } from '@/components/field-icon';
import { Award, Calendar, CheckCircle, HelpCircle, Megaphone, Play, Radio, Target } from '@/components/icons';
import { LiveCard } from '@/components/live-card';
import { companionsOf, enrolledCodes, findCourse, openCohort } from '@/lib/learning';
import { loadLive } from '@/lib/live';
import { channels, coverVideo, duration, previewLesson, totalMinutes } from '@/lib/rules';
import { currentUser } from '@/lib/session';

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await findCourse((await params).code);
  return course ? { title: `${course.title} (${course.code})`, description: course.summary } : {};
}

export default async function CoursePage({ params }: Props) {
  const course = await findCourse((await params).code);
  if (!course) notFound();
  const [companions, user, cohort] = await Promise.all([companionsOf(course), currentUser(), openCohort()]);
  const enrolled = user ? await enrolledCodes(user.id) : new Set<string>();
  const joined = enrolled.has(course.code);
  const live = await loadLive({ userId: user?.id, course: course.code, limit: 4 });
  const open = course.status === 'open';
  const here = `/courses/${course.code}`;
  const hidden = <input type="hidden" name="course" value={course.code} />;
  const videos = course.modules.flatMap((m) => m.lessons).filter((l) => l.video);
  const cover = coverVideo(course);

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
          {joined ? (
            <>
              <p className="text-xl font-extrabold">You have joined this course</p>
              <Link href="/dashboard" className="btn mt-5 w-full">Go to my learning</Link>
            </>
          ) : !open ? (
            <>
              <p className="text-xl font-extrabold">Being prepared</p>
              <p className="mt-2 text-muted">Join the waiting list to save your interest.</p>
              {user ? <ActionForm action={joinWaitingList} submit="Join the waiting list">{hidden}</ActionForm> : <Link href={`/sign-up?next=${here}`} className="btn mt-5 w-full">Create an account to join the list</Link>}
            </>
          ) : course.free ? (
            <>
              <p className="text-3xl font-extrabold">Free</p>
              <p className="mt-2 text-muted">Start now and learn at your own pace.</p>
              {user ? <ActionForm action={join} submit={`Join ${course.code}`}>{hidden}</ActionForm> : <Link href={`/sign-up?next=${here}`} className="btn mt-5 w-full">Create an account to join</Link>}
            </>
          ) : (
            <>
              <p className="text-3xl font-extrabold">₦0 with a code</p>
              <p className="mt-2 text-muted">{cohort?.name ?? 'The first cohort'} is free for people who attend Beyond Code 2027. Your code is sent to the email you registered with.</p>
              {user ? (
                <>
                  <ActionForm action={join} submit="Join with my code" className="mt-5">
                    {hidden}
                    <label className="label" htmlFor="promo">Promo code</label>
                    <input id="promo" name="promo" className="field font-code text-lg uppercase tracking-wide" placeholder="BC27-XXXX-XXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={40} required />
                  </ActionForm>
                  <div className="mt-6 border-t border-line pt-4">
                    <p className="text-sm text-muted">No code? Save your interest for the next places.</p>
                    <ActionForm action={joinWaitingList} submit="Join the waiting list" quiet>{hidden}</ActionForm>
                  </div>
                </>
              ) : <Link href={`/sign-up?next=${here}`} className="btn mt-5 w-full">Create an account to join</Link>}
            </>
          )}
          <dl className="mt-6 grid gap-2 border-t border-line pt-5 text-[15px]">
            <div className="flex justify-between gap-4"><dt className="flex items-center gap-2 text-muted"><Calendar className="h-4 w-4" />Length</dt><dd className="font-bold">{course.weeks} weeks</dd></div>
            <div className="flex justify-between gap-4"><dt className="flex items-center gap-2 text-muted"><Target className="h-4 w-4" />Level</dt><dd className="font-bold">Beginner</dd></div>
            {videos.length > 0 && <div className="flex justify-between gap-4"><dt className="flex items-center gap-2 text-muted"><Play className="h-4 w-4" />Video</dt><dd className="font-bold">{duration(totalMinutes(course))}</dd></div>}
            <div className="flex justify-between gap-4"><dt className="flex items-center gap-2 text-muted"><Radio className="h-4 w-4" />Live classes</dt><dd className="font-bold">{live.length ? `${live.length} coming up` : 'Weekly'}</dd></div>
            {companions.length > 0 && <div className="flex justify-between gap-4"><dt className="text-muted">Comes with</dt><dd className="text-right font-bold">{companions.map((c) => c.title).join(', ')}</dd></div>}
          </dl>
          </div>
        </div>
      </aside>

      <section className="min-w-0" aria-labelledby="curriculum">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="curriculum" className="text-2xl font-extrabold">Curriculum</h2>
          {!joined && open && previewLesson(course) && <Link href={`/learn/${course.code}/1-1`} className="link">Try the first lesson free</Link>}
        </div>
        <Curriculum course={course} companions={companions} access={{ enrolled, preview: previewLesson(course)?.id ?? null }} />
      </section>

      <section className="min-w-0" aria-labelledby="live">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="live" className="flex items-center gap-2 text-2xl font-extrabold"><Radio className="h-6 w-6 text-tangerine" />Live classes</h2>
          <Link href="/live" className="link">See every live class</Link>
        </div>
        {live.length ? <div className="grid gap-3">{live.map((l) => <LiveCard key={l.id} live={l} user={user} compact />)}</div>
          : <p className="sheet p-5 text-muted">No live class is scheduled for {course.code} yet. Open classes for everyone are on the live classes page.</p>}
      </section>    </div>
  );
}
