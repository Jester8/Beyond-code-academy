'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { finishLesson, useAcademy } from '@/lib/store';
import { Play } from './icons';

/** Seconds of video a visitor can watch before we ask them to create an account (and again after each further stretch). */
export const GUEST_LIMIT = 4 * 60;
const GUEST_KEY = 'beyond-code-academy:guest-seconds';

/** Seconds of video watched on this device without an account, across every lesson. */
function addGuestSecond() {
  let n = 0;
  try {
    n = (Number(localStorage.getItem(GUEST_KEY)) || 0) + 1;
    localStorage.setItem(GUEST_KEY, String(n));
  } catch { /* storage blocked: count nothing */ }
  return n;
}

type YTPlayer = { getPlayerState?: () => number; pauseVideo: () => void; destroy: () => void; getIframe: () => HTMLIFrameElement };
type YTApi = { Player: new (el: HTMLElement, options: object) => YTPlayer };
declare global { interface Window { YT?: YTApi; onYouTubeIframeAPIReady?: () => void } }

let api: Promise<YTApi> | null = null;
/** YouTube's own player script, loaded once. It tells us when the video is playing, so we can count watch time. */
function loadYouTube() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  api ??= new Promise((resolve) => {
    const before = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { before?.(); resolve(window.YT!); };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(script);
  });
  return api;
}

const PLAYING = 1;

export function VideoPlayer({ id, title }: { id: string; title: string }) {
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const { ready, user } = useAcademy();
  const guest = useRef(false);
  guest.current = ready && !user;
  const here = encodeURIComponent(usePathname());

  useEffect(() => {
    const box = host.current!;
    const el = document.createElement('div'); // YouTube swaps this for its iframe, so React never touches it
    box.appendChild(el);
    let gone = false;
    loadYouTube().then((YT) => {
      if (gone) return;
      player.current = new YT.Player(el, {
        videoId: id, host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%',
        playerVars: { rel: 0, playsinline: 1, origin: window.location.origin },
        events: { onReady: (e: { target: YTPlayer }) => { e.target.getIframe().title = `${title} (YouTube video)`; } },
      });
    });
    const timer = setInterval(() => {
      const p = player.current;
      if (!guest.current || !p?.getPlayerState || p.getPlayerState() !== PLAYING) return;
      if (addGuestSecond() % GUEST_LIMIT === 0) {
        p.pauseVideo();
        if (!dialog.current?.open) dialog.current?.showModal();
      }
    }, 1000);
    return () => {
      gone = true;
      clearInterval(timer);
      player.current?.destroy();
      player.current = null;
      box.replaceChildren();
    };
  }, [id, title]);

  return (
    <>
      <div ref={host} className="aspect-video w-full overflow-hidden rounded-lg bg-ink shadow-[0_20px_60px_rgba(11,10,18,0.18)] [&>iframe]:h-full [&>iframe]:w-full" />
      <dialog ref={dialog} aria-labelledby="keep-watching" className="w-[min(92vw,440px)] rounded-2xl bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/70 backdrop:backdrop-blur-sm">
        <div className="p-6 text-center sm:p-8">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-lime text-ink"><Play className="h-7 w-7" /></span>
          <h2 id="keep-watching" className="mt-5 text-2xl font-extrabold">Enjoying the lesson?</h2>
          <p className="mt-2 text-muted">Create a free account to keep watching, save your progress and join live classes with tutors. It takes a minute.</p>
          <Link href={`/sign-up?next=${here}`} className="btn mt-6 w-full">Create a free account</Link>
          <p className="mt-4 text-sm text-muted">Already have one? <Link href={`/sign-in?next=${here}`} className="link">Sign in</Link></p>
          <form method="dialog" className="mt-2"><button className="min-h-[44px] text-sm font-bold text-muted hover:text-ink">Not now</button></form>
        </div>
      </dialog>
    </>
  );
}

/** Students say when they have watched a video. Long videos can take several sittings. */
export function MarkWatched({ lesson, done, minutes, joined, signedIn, next }: {
  course: string; lesson: string; done: boolean; minutes: number; joined: boolean; signedIn: boolean; next: { href: string; label: string };
}) {
  const [finished, setFinished] = useState(done);
  const [error, setError] = useState('');
  const here = usePathname();
  const long = minutes >= 120;
  return (
    <section aria-labelledby="watched" className="sheet mt-8 p-5 sm:p-7" aria-live="polite">
      {finished ? (
        <>
          <h2 id="watched" className="text-xl font-extrabold text-lime-deep">Lesson finished</h2>
          <p className="mt-1 text-muted">You can watch it again any time.</p>
          <Link href={next.href} className="btn mt-5">{next.label}</Link>
        </>
      ) : !signedIn ? (
        <>
          <h2 id="watched" className="text-xl font-extrabold">Free to watch</h2>
          <p className="mt-1 text-muted">Create a free account to save your progress, open the readings and quizzes, and join live classes.</p>
          <Link href={`/sign-up?next=${encodeURIComponent(here)}`} className="btn mt-5">Create a free account</Link>
        </>
      ) : !joined ? (
        <>
          <h2 id="watched" className="text-xl font-extrabold">Free to watch</h2>
          <p className="mt-1 text-muted">Join the course to save your progress and open every week.</p>
          <Link href={next.href} className="btn mt-5">{next.label}</Link>
        </>
      ) : (
        <>
          <h2 id="watched" className="text-xl font-extrabold">When you have watched it</h2>
          <p className="mt-1 max-w-xl text-muted">
            {long ? 'This is a long course. Watch it over several days, take notes as you go, and come back here when you reach the end.' : 'Take a note of one thing you will use this week, then mark the lesson as finished.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <button type="button" className="btn"
              onClick={() => { if (finishLesson(lesson)) setFinished(true); else setError('Sign in again to save your progress.'); }}>
              I have watched it
            </button>
            {error && <p role="alert" className="font-semibold text-tangerine-deep">{error}</p>}
          </div>
        </>
      )}
    </section>
  );
}
