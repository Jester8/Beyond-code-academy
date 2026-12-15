'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { markWatched } from '@/app/actions';

export function VideoPlayer({ id, title }: { id: string; title: string }) {
  return (
    <div className="aspect-video w-full overflow-hidden rounded-lg bg-ink shadow-[0_20px_60px_rgba(11,10,18,0.18)]">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
        title={`${title} (YouTube video)`}
        className="h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}

/** Students say when they have watched a video. Long videos can take several sittings. */
export function MarkWatched({ course, lesson, done, minutes, joined, signedIn, next }: {
  course: string; lesson: string; done: boolean; minutes: number; joined: boolean; signedIn: boolean; next: { href: string; label: string };
}) {
  const [finished, setFinished] = useState(done);
  const [error, setError] = useState('');
  const [pending, start] = useTransition();
  const long = minutes >= 120;
  return (
    <section aria-labelledby="watched" className="sheet mt-8 p-5 sm:p-7" aria-live="polite">
      {finished ? (
        <>
          <h2 id="watched" className="text-xl font-extrabold text-lime-deep">Lesson finished</h2>
          <p className="mt-1 text-muted">You can watch it again any time.</p>
          <Link href={next.href} className="btn mt-5">{next.label}</Link>
        </>
      ) : !joined ? (
        <>
          <h2 id="watched" className="text-xl font-extrabold">This is a free preview</h2>
          <p className="mt-1 text-muted">Join the course to save your progress and unlock every week.</p>
          <Link href={signedIn ? next.href : `/sign-up?next=${encodeURIComponent(next.href)}`} className="btn mt-5">{signedIn ? next.label : 'Create an account to continue'}</Link>
        </>
      ) : (
        <>
          <h2 id="watched" className="text-xl font-extrabold">When you have watched it</h2>
          <p className="mt-1 max-w-xl text-muted">
            {long ? 'This is a long course. Watch it over several days, take notes as you go, and come back here when you reach the end.' : 'Take a note of one thing you will use this week, then mark the lesson as finished.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <button type="button" className="btn" disabled={pending}
              onClick={() => start(async () => { const r = await markWatched(course, lesson); if (r.ok) setFinished(true); else setError(r.error ?? 'Please try again.'); })}>
              {pending ? 'Saving' : 'I have watched it'}
            </button>
            {error && <p role="alert" className="font-semibold text-tangerine-deep">{error}</p>}
          </div>
        </>
      )}
    </section>
  );
}
