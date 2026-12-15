import Link from 'next/link';
import { channels, type Course, coverVideo, duration, totalMinutes } from '@/lib/rules';
import { FieldIcon } from './field-icon';
import { Book, Calendar, Clock, Gift, Megaphone, Play, Ticket } from './icons';

export const KIND = { tech: { label: 'Tech', tile: 'bg-violet text-white' }, business: { label: 'Marketing and sales', tile: 'bg-tangerine text-ink' }, ai: { label: 'AI', tile: 'bg-lime text-ink' } };

export function CodeTile({ course, className = '' }: { course: Pick<Course, 'code' | 'kind'>; className?: string }) {
  return <span className={`inline-flex items-center rounded-md px-3 py-1.5 font-code text-lg font-bold leading-none ${KIND[course.kind].tile} ${className}`}>{course.code}</span>;
}

export const thumbnail = (video: string) => `https://i.ytimg.com/vi/${video}/hqdefault.jpg`;

/** A course as a picture card: the first video's thumbnail, who made the videos, and what it comes with. */
export function CourseCard({ course }: { course: Course }) {
  const cover = coverVideo(course);
  const lessons = course.modules.flatMap((m) => m.lessons);
  const videos = lessons.filter((l) => l.video).length;
  const makers = channels(course);
  const open = course.status === 'open';
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-white transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_44px_rgba(11,10,18,0.12)]">
      <div className="relative aspect-video overflow-hidden bg-ink">
        {cover && <img src={thumbnail(cover)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />}
        <span className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" aria-hidden="true" />
        <CodeTile course={course} className="absolute left-3 top-3 px-2.5 py-1 text-base shadow-md" />
        {videos > 0 && (
          <span className="absolute bottom-3 left-3 flex items-center gap-3 text-xs font-bold text-white">
            <span className="flex items-center gap-1"><Play className="h-4 w-4" />{videos} {videos === 1 ? 'video' : 'videos'}</span>
            <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{duration(totalMinutes(course))}</span>
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted"><FieldIcon field={course.category} className="h-4 w-4 text-violet" />{course.category}</p>
        <h3 className="mt-2 text-lg font-extrabold leading-snug">
          <Link href={`/courses/${course.code}`} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-offset-2 focus-visible:after:outline-violet">{course.title}</Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[15px] leading-relaxed text-muted">{course.summary}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />{course.weeks} weeks</span>
          <span className="flex items-center gap-1.5"><Book className="h-4 w-4" />{lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'}</span>
        </p>
        {makers.length > 0 && <p className="mt-1.5 text-sm text-muted">Videos by <span className="font-semibold text-ink">{makers[0]}</span>{makers.length > 1 && ` and ${makers.length - 1} more`}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4 text-[13px] font-bold">
          {!open ? <span className="text-muted">Being prepared</span> : course.free
            ? <span className="flex items-center gap-1 rounded-md bg-lime-soft px-2 py-1 text-lime-deep"><Gift className="h-4 w-4" />Free</span>
            : <span className="flex items-center gap-1 rounded-md bg-violet-soft px-2 py-1 text-violet"><Ticket className="h-4 w-4" />₦0 with a code</span>}
          {course.companions.length > 0 && <span className="flex items-center gap-1 rounded-md bg-tangerine-soft px-2 py-1 text-tangerine-deep"><Megaphone className="h-4 w-4" />Sell it: {course.companions.join(' + ')}</span>}
        </div>
      </div>
    </article>
  );
}
