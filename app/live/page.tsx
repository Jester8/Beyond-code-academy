import type { Metadata } from 'next';
import { scheduleClass } from '@/app/live-actions';
import { ActionForm } from '@/components/action-form';
import { IconField, IconSelect } from '@/components/icon-field';
import { Book, Calendar, Clock, Radio, Users, Video } from '@/components/icons';
import { dayHeading, LiveCard } from '@/components/live-card';
import { loadCourses } from '@/lib/learning';
import { loadLive } from '@/lib/live';
import { lagosDay } from '@/lib/rules';
import { currentUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Live classes' };

export default async function Live() {
  const user = await currentUser();
  const [classes, courses] = await Promise.all([loadLive({ userId: user?.id }), loadCourses()]);
  const days = Map.groupBy(classes, (c) => lagosDay(c.startsAt));
  const staff = user && user.role !== 'student';
  const mine = classes.filter((c) => c.mine).length;

  return (
    <div className="wrap py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-tangerine-soft px-3 py-1 text-sm font-bold text-tangerine-deep"><Radio className="h-4 w-4" />Live with a tutor</p>
          <h1 className="mt-3 text-4xl font-extrabold sm:text-6xl">Live classes</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">Learn in real time with Beyond Code tutors and other students who want to grow in tech. Ask questions, build along and get feedback. Every class is free.</p>
        </div>
        {user && !staff && <p className="flex items-center gap-2 rounded-lg bg-white px-4 py-3 font-bold shadow-sm"><Users className="h-5 w-5 text-violet" />{mine} {mine === 1 ? 'seat' : 'seats'} saved</p>}
      </div>

      <div className={`mt-10 grid gap-10 ${staff ? 'lg:grid-cols-[1fr_360px]' : ''}`}>
        <div className="min-w-0">
          {classes.length === 0 ? (
            <div className="sheet p-8"><p className="text-lg font-bold">No live classes are scheduled yet.</p><p className="mt-1 text-muted">New classes appear here as soon as a tutor schedules them.</p></div>
          ) : [...days].map(([day, list]) => (
            <section key={day} className="mb-10" aria-labelledby={`d-${day}`}>
              <h2 id={`d-${day}`} className="mb-4 flex items-center gap-2 text-xl font-extrabold"><Calendar className="h-5 w-5 text-violet" />{day === lagosDay(new Date()) ? 'Today' : dayHeading(list[0].startsAt)}</h2>
              <div className="grid gap-3">{list.map((c) => <LiveCard key={c.id} live={c} user={user} />)}</div>
            </section>
          ))}
          <p className="text-sm text-muted">Times are Nigerian time (WAT).</p>
        </div>

        {staff && (
          <aside aria-labelledby="schedule">
            <ActionForm action={scheduleClass} submit="Schedule the class" wide className="sheet grid gap-4 p-6 lg:sticky lg:top-6">
              <h2 id="schedule" className="flex items-center gap-2 text-xl font-extrabold"><Video className="h-5 w-5 text-violet" />Schedule a class</h2>
              <IconField id="title" label="Title" icon={Book} maxLength={120} required placeholder="Build your first web page" />
              <IconSelect id="course" label="For" icon={Users} defaultValue="" options={[['', 'Open to everyone'], ...courses.filter((c) => c.status === 'open').map((c) => [c.code, `${c.code}: ${c.title}`] as const)]} />
              <div className="grid grid-cols-2 gap-3">
                <IconField id="day" label="Date" icon={Calendar} type="date" required min={lagosDay(new Date())} />
                <IconField id="time" label="Start (WAT)" icon={Clock} type="time" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <IconField id="minutes" label="Minutes" icon={Clock} type="number" min={15} max={240} step={15} defaultValue={60} required />
                <IconField id="capacity" label="Seats" icon={Users} type="number" min={1} max={1000} placeholder="No limit" />
              </div>
              <IconField id="link" label="Meeting link" icon={Video} type="url" placeholder="https://meet.google.com/..." help="Google Meet, Zoom or Teams. Only people with a seat see it, from 15 minutes before." />
              <div>
                <label htmlFor="description" className="label">What you will cover</label>
                <textarea id="description" name="description" maxLength={500} rows={3} className="field py-3" />
              </div>
            </ActionForm>
          </aside>
        )}
      </div>
    </div>
  );
}
