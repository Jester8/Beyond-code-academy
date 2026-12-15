import Link from 'next/link';
import { CourseCard, thumbnail } from '@/components/course-card';
import { FieldIcon } from '@/components/field-icon';
import { ArrowRight, Megaphone, Play, Radio } from '@/components/icons';
import { Photo } from '@/components/photo';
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
};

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

      <section className="wrap pt-16 sm:pt-24" aria-labelledby="fields">
        <h2 id="fields" className="text-3xl font-extrabold sm:text-5xl">Every field of tech</h2>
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
    </>
  );
}
