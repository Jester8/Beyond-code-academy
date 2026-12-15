import Link from 'next/link';
import { cancelClass, leaveSeat, saveSeat } from '@/app/live-actions';
import type { LiveClass } from '@/lib/live';
import { LAGOS } from '@/lib/rules';
import type { User } from '@/lib/session';
import { ConfirmButton } from './confirm-button';
import { Clock, External, Radio, Users } from './icons';

const when = (d: Date, opts: Intl.DateTimeFormatOptions) => d.toLocaleString('en-GB', { timeZone: LAGOS, hour12: true, ...opts });
export const dayHeading = (d: Date) => when(d, { weekday: 'long', day: 'numeric', month: 'long' });
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

/** One live class, with the right button for who is looking and when. */
export function LiveCard({ live, user, compact = false }: { live: LiveClass; user: User | null; compact?: boolean }) {
  const staff = !!user && (user.role === 'admin' || live.tutorId === user.id);
  const full = live.capacity !== null && live.seats >= live.capacity && !live.mine;
  const open = live.state === 'live' || live.state === 'soon';
  const end = new Date(live.startsAt.getTime() + live.minutes * 60_000);
  const btn = 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-4 text-sm font-bold transition-colors';

  let action: React.ReactNode;
  if (!user) action = <Link href={`/sign-in?next=/live`} className={`${btn} bg-violet text-white hover:bg-ink`}>Sign in to save a seat</Link>;
  else if ((live.mine || staff) && open && live.joinUrl) action = <a href={live.joinUrl} target="_blank" rel="noopener noreferrer" className={`${btn} bg-lime text-ink hover:bg-ink hover:text-white`}><Radio className="h-4 w-4" />Join now<External className="h-4 w-4" /></a>;
  else if (live.mine) action = (
    <div className="flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-lime-deep">You have a seat</span>
      {!open && <form action={leaveSeat.bind(null, live.id)}><button className="link min-h-[44px] text-sm">Give it up</button></form>}
    </div>
  );
  else if (full) action = <span className="text-sm font-bold text-muted">Class is full</span>;
  else if (!staff) action = <form action={saveSeat.bind(null, live.id)}><button className={`${btn} bg-violet text-white hover:bg-ink`}>Save my seat</button></form>;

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
        {!compact && live.description && <p className="mt-1 text-[15px] text-muted">{live.description}</p>}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-2 font-semibold"><span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[11px] font-bold text-white">{initials(live.tutor)}</span>{live.tutor}</span>
            <span className="inline-flex items-center gap-1 text-muted"><Users className="h-4 w-4" />{live.capacity ? `${live.seats} of ${live.capacity} seats` : `${live.seats} going`}</span>
          </p>
          {action}
        </div>
        {(live.mine || staff) && open && !live.joinUrl && <p className="mt-2 text-sm text-muted">The tutor will add the meeting link here.</p>}
        {(live.mine || staff) && !open && <p className="mt-2 text-sm text-muted">The join button appears here 15 minutes before the start.</p>}
        {staff && <form action={cancelClass.bind(null, live.id)} className="mt-1"><ConfirmButton question={`Cancel "${live.title}"? ${live.seats} ${live.seats === 1 ? 'student loses their seat' : 'students lose their seats'}.`} className="min-h-[40px] text-sm font-bold text-tangerine-deep hover:underline">Cancel this class</ConfirmButton></form>}
      </div>
    </article>
  );
}
