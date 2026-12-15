import Link from 'next/link';
import { Book, Compass, Grid, Radio, Target } from './icons';

const NAV = [
  ['/dashboard', 'Overview', Grid],
  ['/dashboard#courses', 'My courses', Book],
  ['/live', 'Live classes', Radio],
  ['/courses', 'Find courses', Compass],
  ['/welcome', 'Learning goals', Target],
] as const;

/** The student area: a menu at the side on a computer, a row of buttons on a phone. */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="wrap grid gap-6 py-6 sm:py-8 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-10">
      <nav aria-label="Student" className="-mx-5 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:overflow-visible lg:px-0">
        <ul className="flex gap-2 lg:sticky lg:top-6 lg:flex-col lg:gap-1">
          {NAV.map(([href, label, Icon], i) => (
            <li key={href}>
              <Link href={href} aria-current={i === 0 ? 'page' : undefined}
                className="flex min-h-[44px] items-center gap-3 whitespace-nowrap rounded-lg border border-line bg-white px-3.5 text-[15px] font-bold transition-colors hover:border-ink/20 aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white lg:border-transparent lg:bg-transparent lg:hover:bg-white">
                <Icon className="h-5 w-5" />{label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function Stat({ icon: Icon, value, label, tone }: { icon: typeof Grid; value: string | number; label: string; tone: string }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-line bg-white p-4 sm:p-5">
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg ${tone}`}><Icon className="h-5 w-5" /></span>
      <span className="min-w-0"><span className="block text-2xl font-extrabold tabular-nums leading-tight">{value}</span><span className="block text-sm text-muted">{label}</span></span>
    </div>
  );
}

export function Bar({ percent, className = '' }: { percent: number; className?: string }) {
  return (
    <span className={`block h-2 overflow-hidden rounded-full bg-line ${className}`} role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${percent}% done`}>
      <span className={`block h-full rounded-full ${percent >= 100 ? 'bg-lime' : 'bg-violet'}`} style={{ width: `${Math.max(percent, percent ? 4 : 0)}%` }} />
    </span>
  );
}
