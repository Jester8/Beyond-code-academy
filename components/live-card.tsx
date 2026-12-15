'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { type LiveClass, upcoming } from '@/lib/live';
import { LAGOS, lagosDay } from '@/lib/rules';
import { leaveSeat, saveSeat, useAcademy } from '@/lib/store';
import { Calendar, Clock, External, Radio, Users } from './icons';

const when = (d: Date, opts: Intl.DateTimeFormatOptions) => d.toLocaleString('en-GB', { timeZone: LAGOS, hour12: true, ...opts });
const dayHeading = (d: Date) => when(d, { weekday: 'long', day: 'numeric', month: 'long' });

/** The time, read only in the browser (so a built page never shows stale dates) and refreshed every half minute. */
export function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** One live class, with the right button for who is looking and when. */
export function LiveCard({ live, compact = false }: { live: LiveClass; compact?: boolean }) {
  const { user } = useAcademy();
  const mine = !!user?.seats.includes(live.id);
  const open = live.state === 'live' || live.state === 'soon';
  const end = new Date(live.startsAt.getTime() + live.minutes * 60_000);
  const btn = 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-4 text-sm font-bold transition-colors';

  let action: React.ReactNode;
  if (!user) action = <Link href="/sign-in?next=/live" className={`${btn} bg-violet text-white hover:bg-ink`}>Sign in to save a seat</Link>;
  else if (mine && open && live.joinUrl) action = <a href={live.joinUrl} target="_blank" rel="noopener noreferrer" className={`${btn} bg-lime text-ink hover:bg-ink hover:text-white`}><Radio className="h-4 w-4" />Join now<External className="h-4 w-4" /></a>;
  else if (mine) action = (
    <div className="flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-lime-deep">You have a seat</span>
      {!open && <button type="button" className="link min-h-[44px] text-sm" onClick={() => leaveSeat(live.id)}>Give it up</button>}
    </div>
  );
  else action = <button type="button" className={`${btn} bg-violet text-white hover:bg-ink`} onClick={() => saveSeat(live.id)}>Save my seat</button>;

  return (
    <article className={`flex gap-4 rounded-xl border border-line bg-white ${compact ? 'p-4' : 'p-5'}`}>
      <div className={`grid shrink-0 place-items-center rounded-lg text-center ${live.state === 'live' ? 'bg-tangerine text-ink' : 'bg-violet-soft text-violet'} ${compact ? 'h-14 w-14' : 'h-16 w-16'}`}>
        <span className="leading-none">
          <span className="block text-xs font-bold uppercase">{when(live.startsAt, { month: 'short' })}</span>
          <span className="block text-2xl font-extrabold">{when(live.startsAt, { day: 'numeric' })}</span>
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          {live.state === 'live' && <span className="inline-flex items-center gap-1 rounded bg-tangerine px-1.5 py-0.5 text-xs font-extrabold uppercase text-ink"><Radio className="h-3.5 w-3.5" />Live now</span>}
          <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" />{when(live.startsAt, { weekday: 'short', hour: 'numeric', minute: '2-digit' })} to {when(end, { hour: 'numeric', minute: '2-digit' })}</span>
          {live.courseCode ? <Link href={`/courses/${live.courseCode}`} className="relative z-10 font-code font-bold text-violet hover:underline">{live.courseCode}</Link> : <span className="font-bold text-ink">Open to everyone</span>}
        </p>
        <h3 className={`mt-1 font-extrabold leading-snug ${compact ? 'text-base' : 'text-lg'}`}>{live.title}</h3>
        {!compact && <p className="mt-1 text-[15px] text-muted">{live.description}</p>}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-2 font-semibold"><span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[11px] font-bold text-white">BC</span>{live.tutor}</span>
            <span className="inline-flex items-center gap-1 text-muted"><Users className="h-4 w-4" />{live.capacity ? `${live.capacity} seats` : 'No seat limit'}</span>
          </p>
          {action}
        </div>
        {mine && open && !live.joinUrl && <p className="mt-2 text-sm text-muted">The meeting link will appear here as soon as the tutor adds it.</p>}
        {mine && !open && <p className="mt-2 text-sm text-muted">The join button appears here 15 minutes before the start.</p>}
      </div>
    </article>
  );
}

/** The full timetable for the next two weeks, grouped by day. */
export function LiveSchedule() {
  const now = useNow();
  const { user } = useAcademy();
  if (!now) return <p className="mb-10 text-muted">Loading the timetable</p>;
  const classes = upcoming({ now });
  const days = Map.groupBy(classes, (c) => lagosDay(c.startsAt));
  const mine = classes.filter((c) => user?.seats.includes(c.id)).length;
  return (
    <>
      {user && <p className="mb-8 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-3 font-bold shadow-sm"><Users className="h-5 w-5 text-violet" />{mine} {mine === 1 ? 'seat' : 'seats'} saved</p>}
      {[...days].map(([day, list]) => (
        <section key={day} className="mb-10" aria-labelledby={`d-${day}`}>
          <h2 id={`d-${day}`} className="mb-4 flex items-center gap-2 text-xl font-extrabold"><Calendar className="h-5 w-5 text-violet" />{day === lagosDay(now) ? 'Today' : dayHeading(list[0].startsAt)}</h2>
          <div className="grid gap-3">{list.map((c) => <LiveCard key={c.id} live={c} />)}</div>
        </section>
      ))}
    </>
  );
}

/** The next few classes for one course, on its course page. */
export function CourseLive({ course }: { course: string }) {
  const now = useNow();
  if (!now) return null;
  const classes = upcoming({ now, course }).slice(0, 4);
  return classes.length ? <div className="grid gap-3">{classes.map((l) => <LiveCard key={l.id} live={l} compact />)}</div>
    : <p className="sheet p-5 text-muted">No live class is set for {course} yet. Open classes for everyone are on the live classes page.</p>;
}

/** A short list for the side of the dashboard. */
export function LiveSoon() {
  const now = useNow();
  const { user } = useAcademy();
  if (!now) return null;
  const classes = upcoming({ now }).slice(0, 4);
  return (
    <ul className="mt-3 grid gap-3">
      {classes.map((l) => (
        <li key={l.id}>
          <Link href="/live" className="flex gap-3 rounded-lg p-1 hover:bg-paper">
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg text-center leading-none ${l.state === 'live' ? 'bg-tangerine text-ink' : 'bg-violet-soft text-violet'}`}>
              <span><span className="block text-[10px] font-bold uppercase">{when(l.startsAt, { month: 'short' })}</span><span className="block text-base font-extrabold">{when(l.startsAt, { day: 'numeric' })}</span></span>
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold leading-snug">{l.title}</span>
              <span className="block text-xs text-muted">{l.state === 'live' ? 'Live now' : when(l.startsAt, { hour: 'numeric', minute: '2-digit' })}{user?.seats.includes(l.id) && ', seat saved'}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
