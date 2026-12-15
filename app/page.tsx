import Link from 'next/link';
import { CourseCard, thumbnail } from '@/components/course-card';
import { FieldIcon } from '@/components/field-icon';
import { ArrowRight, Award, Book, Check, ChevronDown, Compass, Gift, Megaphone, Play, Radio, Search, Target, Users } from '@/components/icons';
import { Photo } from '@/components/photo';
import { Reviews } from '@/components/reviews';
import { Track } from '@/components/track';
import { CATEGORIES } from '@/db/catalogue';
import { loadCourses, openCohort } from '@/lib/learning';
import { coverVideo } from '@/lib/rules';
import { currentUser } from '@/lib/session';

const FEATURED = ['DA101', 'FE101', 'UX101', 'AU101', 'CY101', 'MK103'];
const HERO = {
  learning: 'photo-1655720357872-ce227e4164ba', // Iwaria Inc., unsplash.com/photos/M7ALc3UuX_g
  speaker: 'photo-1744973149714-46786187c6aa', // Lisa Marie Theck, unsplash.com/photos/j6QC0XoxMrE
  team: 'photo-1573164574511-73c773193279', // Christina @ wocintechchat.com, unsplash.com/photos/rg1y72eKw6o
  pair: 'photo-1645620766046-b129a9c5f658', // Francis Odeyemi, unsplash.com/photos/5WOySQOZ2t4
};

const WHY = [
  { icon: Megaphone, gap: 'Most courses stop at the skill.', answer: 'Every tech course here comes with the marketing and sales that suit it, week by week: finding clients, pricing, proposals and the first call.' },
  { icon: Users, gap: 'Learning alone is hard to finish.', answer: 'Weekly live classes with Beyond Code tutors, office hours and other students learning the same thing as you.' },
  { icon: Gift, gap: 'Good courses cost too much.', answer: 'Courses are built on the best free videos on the internet, put in order and explained. Most are free; the rest are free with a Beyond Code 2027 promo code.' },
  { icon: Target, gap: 'A certificate alone does not win work.', answer: 'You finish with a real project, presented as if to a paying client, so you have something to show.' },
];

const STEPS = [
  { icon: Compass, title: 'Pick a course', text: 'Answer four quick questions and we suggest where to start, or browse every field yourself.' },
  { icon: Book, title: 'Learn week by week', text: 'Each week has two lanes: learn the skill, then learn how to sell it. A few hours a week, on your phone or laptop.' },
  { icon: Radio, title: 'Join live classes', text: 'Save a seat, ask questions, build along with a tutor and get feedback on your work.' },
  { icon: Award, title: 'Build and present', text: 'Pass the exam, then present a real project as if to a paying client. Your portfolio starts here.' },
];

const FAQ = [
  ['Is it really free?', 'Most courses are free. A few, such as Data Analytics and Frontend Development, are ₦0 with a promo code from Beyond Code 2027. There are no hidden fees.'],
  ['Do I need a laptop?', 'You can watch lessons and take quizzes on a phone. For coding and design projects a laptop helps a lot; a shared or borrowed one is fine.'],
  ['How much time does it take?', 'Each course page shows how many weeks it runs and the hours per week. Most people study a few hours a week alongside work or school.'],
  ['How do live classes work?', 'Tutors schedule classes on the Live classes page. Save a seat, and the join link appears 15 minutes before the start. All times are Lagos time (WAT).'],
  ['Who teaches the courses?', 'Lessons use videos from trusted free teachers such as freeCodeCamp, put in order with readings and quizzes. Beyond Code tutors run the live classes and review your project.'],
  ['Will I get a certificate?', 'You finish with a project you can show clients and employers. Certificates are coming for the first group of students.'],
];

export default async function Home() {
  const [all, cohort, user] = await Promise.all([loadCourses(), openCohort(), currentUser()]);
  const courses = all.filter((c) => c.status === 'open');
  const find = (code: string) => all.find((c) => c.code === code)!;
  const example = find('DA101');
  const videoCount = new Set(courses.flatMap((c) => c.modules.flatMap((m) => m.lessons.map((l) => l.video)).filter(Boolean))).size;

  return (
    <>
      <section className="bg-ink text-white">
        <div className="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div>
            <h1 className="text-[2.7rem] font-extrabold leading-[1.02] sm:text-6xl xl:text-7xl">
              <span className="block">Learn the skill.</span> <span className="block text-lime">Learn how to sell it.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">
              Many people finish a tech course and still cannot earn from it. Here, every tech course comes with the marketing and sales that suit that kind of product, so you finish with a skill, a portfolio and practice at winning a client.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/courses" className="btn group bg-lime text-ink hover:bg-white">Browse free courses<ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" /></Link>
              <Link href={user ? '/dashboard' : '/sign-up'} className="btn border-2 border-white/25 bg-transparent hover:border-white hover:bg-transparent">{user ? 'Go to my learning' : 'Create your account'}</Link>
            </div>
            <form action="/courses" role="search" className="mt-6 flex max-w-xl items-center gap-2 rounded-xl bg-white/10 p-1.5 ring-1 ring-white/15 focus-within:ring-lime">
              <Search className="ml-2.5 h-5 w-5 shrink-0 text-white/60" />
              <label htmlFor="home-search" className="sr-only">Search courses</label>
              <input id="home-search" name="q" type="search" placeholder="Search: Python, Figma, sales..." className="min-w-0 flex-1 bg-transparent py-2 text-white placeholder:text-white/50 focus:outline-none" />
              <button className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-ink hover:bg-lime">Search</button>
            </form>
            {cohort && <p className="mt-5 max-w-xl text-sm text-white/70">{cohort.name} opens {cohort.opens}. Data Analytics and Frontend Development are free with a promo code from Beyond Code 2027.</p>}
          </div>
          <div className="relative grid h-[340px] grid-cols-[1.35fr_1fr] grid-rows-2 gap-3 sm:h-[500px]">
            <div className="row-span-2 overflow-hidden rounded-2xl"><Photo id={HERO.learning} w={900} position="45% 40%" eager /></div>
            <div className="overflow-hidden rounded-2xl"><Photo id={HERO.speaker} w={520} h={480} eager /></div>
            <div className="overflow-hidden rounded-2xl"><Photo id={HERO.team} w={520} h={480} eager /></div>
            <span className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-sm font-bold text-ink shadow-lg"><Play className="h-4 w-4 text-violet" />{videoCount} free videos</span>
            <span className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-lime px-3.5 py-2 text-sm font-bold text-ink shadow-lg"><Radio className="h-4 w-4" />Live classes</span>
            <span className="absolute bottom-[calc(50%+1.25rem)] left-4 hidden items-center gap-2 rounded-full bg-tangerine px-3.5 py-2 text-sm font-bold text-ink shadow-lg sm:flex"><Megaphone className="h-4 w-4" />Marketing and sales in every course</span>
          </div>
        </div>
        <dl className="wrap grid grid-cols-3 border-t border-white/10 py-6 text-center sm:text-left">
          {[[CATEGORIES.length, 'fields of tech'], [videoCount, 'free videos'], ['Weekly', 'live classes with tutors']].map(([n, label]) => (
            <div key={label} className="flex flex-col-reverse"><dt className="text-sm text-white/60">{label}</dt><dd className="text-3xl font-extrabold tabular-nums text-white sm:text-4xl">{n}</dd></div>
          ))}
        </dl>
      </section>

      <section className="wrap pt-16 sm:pt-24" aria-labelledby="why">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <p className="font-code text-sm font-bold uppercase tracking-[0.14em] text-violet">Why we exist</p>
            <h2 id="why" className="mt-2 text-3xl font-extrabold leading-tight sm:text-5xl">Talent is everywhere. Getting paid for it is the hard part.</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">Beyond Code started as an event for people building a life in tech. We kept meeting people who had learned to code or design, sometimes twice, and still had no clients and no job. The missing piece was never more tutorials. It was knowing how to find the work, price it and sell it.</p>
            <p className="mt-4 text-lg leading-relaxed text-muted">So we built the Academy: free courses that teach a tech skill and how to earn from it, side by side, with real tutors along the way.</p>
            <div className="mt-8 hidden h-64 overflow-hidden rounded-2xl lg:block"><Photo id={HERO.pair} w={800} position="40% 70%" /></div>
          </div>
          <ul className="grid content-start gap-4 sm:grid-cols-2">
            {WHY.map(({ icon: Icon, gap, answer }) => (
              <li key={gap} className="rounded-xl bg-white p-6 shadow-sm">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-violet-soft text-violet"><Icon /></span>
                <p className="mt-4 text-sm font-bold text-tangerine-deep">{gap}</p>
                <p className="mt-1.5 leading-relaxed"><Check className="mr-1.5 inline h-4 w-4 -translate-y-px text-lime-deep" />{answer}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap pt-16 sm:pt-24" aria-labelledby="how">
        <h2 id="how" className="text-3xl font-extrabold sm:text-5xl">How it works</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative rounded-xl bg-ink p-6 text-white">
              <span className="absolute right-5 top-4 font-code text-4xl font-bold text-white/15" aria-hidden="true">0{i + 1}</span>
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-lime text-ink"><Icon /></span>
              <h3 className="mt-5 text-xl font-extrabold">{title}</h3>
              <p className="mt-2 leading-relaxed text-white/75">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap pt-16 sm:pt-24" aria-labelledby="fields">
        <h2 id="fields" className="text-3xl font-extrabold sm:text-5xl">Browse by field</h2>
        <p className="mt-3 max-w-2xl text-lg text-muted">From code to cloud, design to data, and the marketing and sales that turn each one into income.</p>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map((cat) => {
            const list = courses.filter((c) => c.category === cat);
            const cover = list.map(coverVideo).find(Boolean);
            return (
              <li key={cat}>
                <Link href={`/courses?field=${encodeURIComponent(cat)}`} className="group relative flex h-36 flex-col justify-end overflow-hidden rounded-lg bg-ink p-4 text-white sm:h-44">
                  {cover && <img src={thumbnail(cover)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-45 transition duration-500 group-hover:scale-105 group-hover:opacity-60" />}
                  <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" aria-hidden="true" />
                  <span className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-lg bg-white/95 text-violet shadow"><FieldIcon field={cat} /></span>
                  <span className="relative text-lg font-extrabold leading-tight">{cat}</span>
                  <span className="relative text-sm text-white/70">{list.length} {list.length === 1 ? 'course' : 'courses'}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="wrap pt-16 sm:pt-24" aria-labelledby="featured">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="featured" className="text-3xl font-extrabold sm:text-5xl">Popular places to start</h2>
          <Link href="/courses" className="link">See all courses</Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED.map(find).filter((c) => c?.status === 'open').map((c) => <CourseCard key={c.code} course={c} />)}
        </div>
      </section>

      <section className="wrap pt-16 sm:pt-24" aria-labelledby="lanes">
        <h2 id="lanes" className="max-w-3xl text-3xl font-extrabold leading-tight sm:text-5xl">Two lanes, one week at a time</h2>
        <p className="mb-8 mt-3 max-w-2xl text-lg text-muted">This is {example.title}. The exam stays locked until both lanes are finished.</p>
        <Track course={example} companions={example.companions.map(find)} />
      </section>

      <section className="wrap pt-16 sm:pt-24" aria-labelledby="reviews">
        <Reviews />
      </section>

      <section className="wrap pt-16 sm:pt-24" aria-labelledby="faq">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div>
            <h2 id="faq" className="text-3xl font-extrabold sm:text-5xl">Questions people ask</h2>
            <p className="mt-3 text-lg text-muted">Something else on your mind? Ask in any live class.</p>
          </div>
          <div className="divide-y divide-line rounded-xl bg-white px-6 shadow-sm">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-1">
                <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 text-lg font-extrabold [&::-webkit-details-marker]:hidden">
                  {q}<ChevronDown className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-5 leading-relaxed text-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap pt-16 sm:pt-24" aria-labelledby="start">
        <div className="relative overflow-hidden rounded-2xl bg-violet px-6 py-12 text-white sm:px-12 sm:py-16">
          <svg viewBox="0 0 64 64" className="absolute -right-10 -top-10 h-64 w-64 opacity-25 sm:h-80 sm:w-80" aria-hidden="true"><path fill="#FF4733" fillRule="evenodd" d="M32 9h23v23H32ZM37.3 14.3v12.4h12.4V14.3Z" /><path fill="#94CD01" d="M9 32h23v23h-5.3V40.7L12.8 54.6 9 50.9l13.4-13.6H9Z" /></svg>
          <h2 id="start" className="relative max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">Start this week. Finish with a skill you can sell.</h2>
          <p className="relative mt-4 max-w-xl text-lg text-white/85">Pick a course, save a seat in a live class and take your first lesson today.</p>
          <div className="relative mt-8 flex flex-wrap gap-3">
            <Link href="/courses" className="btn group bg-lime text-ink hover:bg-white">Browse free courses<ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" /></Link>
            <Link href={user ? '/dashboard' : '/sign-up'} className="btn border-2 border-white/40 bg-transparent hover:border-white hover:bg-transparent">{user ? 'Go to my learning' : 'Create your account'}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
