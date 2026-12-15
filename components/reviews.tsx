import Link from 'next/link';
import { Quote, Star } from './icons';

/**
 * SAMPLE REVIEWS for the preview. These people are made up. Replace them with real student
 * reviews (with their permission) before launch: showing invented reviews as real ones misleads
 * students and breaks consumer protection rules.
 */
export const SAMPLE_REVIEWS = [
  { name: 'Chiamaka N.', about: 'Frontend student, Enugu', course: 'FE101', stars: 5, text: 'I had done two coding courses and still had no clients. The selling lessons each week made the difference. I sent my first proposal in week 5.' },
  { name: 'Tunde A.', about: 'Junior data analyst, Lagos', course: 'DA101', stars: 5, text: 'The videos are free online, but the week-by-week plan is what kept me going. This is the first course I have ever finished.' },
  { name: 'Halima B.', about: 'UI/UX student, Kaduna', course: 'UX101', stars: 5, text: 'The live critique class was gold. A tutor went through my Figma screens one by one and showed me exactly what to fix.' },
  { name: 'Emeka O.', about: 'Career changer, Port Harcourt', course: 'CY101', stars: 4, text: 'I work full time, so a few hours a week was all I had. I learn on my phone on the way to work and catch up at weekends.' },
  { name: 'Blessing E.', about: 'Freelance designer, Abuja', course: 'SL101', stars: 5, text: 'Pricing your first project changed how I quote. I stopped undercharging and won a client the same month.' },
  { name: 'Femi K.', about: 'University student, Ibadan', course: 'PY101', stars: 4, text: 'Plain English, no showing off. When I got stuck, the office hours sorted it out in ten minutes.' },
] as const;

const TINTS = ['bg-violet-soft text-violet', 'bg-tangerine-soft text-tangerine-deep', 'bg-lime-soft text-lime-deep'];

export function Stars({ n, className = 'h-4 w-4' }: { n: number; className?: string }) {
  return (
    <span className="flex text-tangerine" role="img" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`${className} ${i > n ? 'text-line' : ''}`} />)}
    </span>
  );
}

export function Reviews() {
  const average = SAMPLE_REVIEWS.reduce((s, r) => s + r.stars, 0) / SAMPLE_REVIEWS.length;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="reviews" className="text-3xl font-extrabold sm:text-5xl">What students say</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">From people learning a skill and how to earn from it.</p>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-white px-5 py-3 shadow-sm">
          <span className="text-3xl font-extrabold tabular-nums">{average.toFixed(1)}</span>
          <span><Stars n={Math.round(average)} /><span className="text-sm text-muted">{SAMPLE_REVIEWS.length} reviews</span></span>
        </div>
      </div>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SAMPLE_REVIEWS.map((r, i) => (
          <li key={r.name} className="flex flex-col rounded-xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <Stars n={r.stars} />
              <Quote className="h-7 w-7 text-line" />
            </div>
            <blockquote className="mt-4 flex-1 text-[17px] leading-relaxed">“{r.text}”</blockquote>
            <div className="mt-6 flex items-center gap-3 border-t border-line pt-4">
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full font-extrabold ${TINTS[i % 3]}`} aria-hidden="true">{r.name.split(' ').map((w) => w[0]).join('')}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold">{r.name}</span>
                <span className="block text-sm text-muted">{r.about}</span>
              </span>
              <Link href={`/courses/${r.course}`} className="rounded bg-ink px-2 py-1 font-code text-xs font-bold text-white hover:bg-violet">{r.course}</Link>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">Sample reviews for this preview. Real student reviews will replace them.</p>
    </>
  );
}
