/** The Academy's rules, kept free of the database and the screen so they are easy to test. */

export type Lesson = { id: string; position: number; title: string; minutes: number; ready: boolean; video: string | null; channel: string | null };
export type Module = { id: string; position: number; title: string; lessons: Lesson[] };
export type Course = {
  code: string;
  kind: 'tech' | 'business' | 'ai';
  category: string;
  title: string;
  summary: string;
  outcomes: string[];
  weeks: number;
  free: boolean;
  status: 'draft' | 'open';
  companions: string[];
  modules: Module[];
};
export type Done = ReadonlySet<string>;

/** A week opens only when every lesson in it is ready: a video, or written text with a quiz. */
export const moduleReady = (m: Module) => m.lessons.length > 0 && m.lessons.every((l) => l.ready);

export const openLessons = (c: Course) => c.modules.filter(moduleReady).flatMap((m) => m.lessons);

/** The lesson anyone can read without an account. */
export const previewLesson = (c: Course) => openLessons(c)[0];

/** Videos are free to watch for everyone, with or without an account. Readings and quizzes open once you join (except the first). */
export const canOpen = (c: Course, lesson: Lesson, joined: boolean) => joined || !!lesson.video || previewLesson(c)?.id === lesson.id;

export function progress(c: Course, done: Done) {
  const all = c.modules.flatMap((m) => m.lessons);
  const finished = all.filter((l) => done.has(l.id)).length;
  return { finished, total: all.length, percent: all.length ? Math.floor((finished / all.length) * 100) : 0, complete: all.length > 0 && finished === all.length };
}

export const nextLesson = (c: Course, done: Done) => openLessons(c).find((l) => !done.has(l.id));

export type Week = { week: number; learn?: Module; sell?: { course: Course; module: Module } };

/** Tech weeks beside the marketing and sales weeks that come with them. */
export function lanes(c: Course, companions: Course[]): Week[] {
  const sell = companions.flatMap((course) => course.modules.map((module) => ({ course, module })));
  const count = Math.max(c.modules.length, sell.length);
  return Array.from({ length: count }, (_, i) => ({ week: i + 1, learn: c.modules[i], sell: sell[i] }));
}

/** One next step across a tech course and its companions: the earliest week first, tech before selling. */
export function nextStep(c: Course, companions: Course[], done: Done) {
  for (const { learn, sell } of lanes(c, companions)) {
    for (const [course, module] of [[c, learn], [sell?.course, sell?.module]] as const) {
      if (!course || !module || !moduleReady(module)) continue;
      const lesson = module.lessons.find((l) => !done.has(l.id));
      if (lesson) return { course, module, lesson };
    }
  }
  return null;
}

/** What still stands between a student and the exam. Empty means it is unlocked. */
export function examNeeds(c: Course, companions: Course[], done: Done) {
  return [c, ...companions].flatMap((course) => {
    const p = progress(course, done);
    return p.complete ? [] : [{ code: course.code, title: course.title, left: p.total - p.finished }];
  });
}

/** The video a course card shows: the first video in the course. */
export const coverVideo = (c: Course) => c.modules.flatMap((m) => m.lessons).find((l) => l.video)?.video ?? null;

/** Who made the videos, most used first, for crediting on cards. */
export function channels(c: Course) {
  const count = new Map<string, number>();
  for (const l of c.modules.flatMap((m) => m.lessons)) if (l.channel) count.set(l.channel, (count.get(l.channel) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
}

/** "40 min" or "12 hrs", rounded the way people say it. */
export function duration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = minutes / 60;
  return hours < 10 ? `${Math.round(hours * 2) / 2} hrs`.replace('.5', '½') : `${Math.round(hours)} hrs`;
}
export const totalMinutes = (c: Course) => c.modules.flatMap((m) => m.lessons).reduce((n, l) => n + l.minutes, 0);

/** Why a course cannot be opened to students yet. */
export function publishProblems(c: Course) {
  const problems: string[] = [];
  if (c.kind === 'tech' && c.companions.length === 0) problems.push('Attach at least one marketing or sales course.');
  if (!c.modules.length) problems.push('Add the weekly outline.');
  else if (!moduleReady(c.modules[0])) problems.push('Finish every lesson in week 1.');
  return problems;
}

export const QUESTIONS = {
  level: { ask: 'Where are you now?', options: { starting: 'Just starting in tech', basics: 'I know the basics', intermediate: 'Intermediate' } },
  interest: { ask: 'What do you want to learn?', options: { web: 'Building websites and software', mobile: 'Mobile apps', data: 'Data', ai: 'AI', design: 'Design', cloud: 'Cloud and security', business: 'Marketing or sales' } },
  goal: { ask: 'What is your goal?', options: { job: 'Get a job', freelance: 'Work as a freelancer', business: 'Grow my own business' } },
  hours: { ask: 'How much time do you have each week?', options: { '2-4': '2 to 4 hours', '5-7': '5 to 7 hours', '8+': '8 hours or more' } },
} as const;
export type Answers = { [K in keyof typeof QUESTIONS]: string };

/** Courses to put in front of a new student, best first. They still choose. */
export function suggest({ interest, goal, hours }: Answers): { code: string; why: string }[] {
  const short = hours === '2-4';
  const first = {
    data: { code: 'DA101', why: 'You chose data. This starts from a spreadsheet and needs no coding background.' },
    web: { code: 'FE101', why: 'You chose web development. You build pages that work on a phone from week 1.' },
    mobile: { code: 'FL101', why: 'You chose mobile apps. Flutter builds for Android and iPhone from one set of code.' },
    design: { code: 'UX101', why: 'You chose design. This takes you from user research to a finished design in Figma.' },
    cloud: { code: 'CY101', why: 'You chose cloud and security. Start with how attacks happen and how to stop them.' },
    business: goal === 'business'
      ? { code: 'SL101', why: 'You want to grow a business, so start with finding and winning clients.' }
      : { code: 'MK101', why: 'Start by showing people what you can do. Sales comes next.' },
    ai: goal === 'job'
      ? { code: 'ML101', why: 'You want a job in AI, so start with how machine learning works.' }
      : { code: 'AI101', why: 'You chose AI. This teaches you to ask clearly and check the answers.' },
  }[interest] ?? { code: 'MK101', why: 'A good first course for anyone, in tech or not.' };
  const picks = [first];
  if (short && !['MK101', 'SL101', 'AI101'].includes(first.code)) {
    picks.push({ code: 'MK101', why: 'With 2 to 4 hours a week, this shorter course may suit you better. It counts towards a tech course later.' });
  } else if (first.code !== 'AI101') picks.push({ code: 'AI101', why: 'A free extra that helps with every other course.' });
  else picks.push({ code: 'MK101', why: 'Use your new AI skills to show people your work.' });
  return picks;
}

const LETTERS = '23456789ABCDEFGHJKMNPQRSTVWXYZ'; // no 0, 1, I, L, O or U: they are easy to misread
export const CODE_SPACE = LETTERS.length;
export function formatCode(numbers: ArrayLike<number>) {
  const s = Array.from({ length: 8 }, (_, i) => LETTERS[numbers[i] % LETTERS.length]).join('');
  return `BC27-${s.slice(0, 4)}-${s.slice(4)}`;
}

/** Accepts the code however it was typed: spaces, lower case or missing dashes. */
export function cleanCode(input: string) {
  const s = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return s.length === 12 ? `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}` : s;
}

/**
 * With no server there is no list of codes to check against, so the site accepts any code in the
 * Beyond Code 2027 format (BC27- and eight letters or digits we use). Each code works once per account.
 */
export const isPromoCode = (code: string) => new RegExp(`^BC27-[${LETTERS}]{4}-[${LETTERS}]{4}$`).test(code);

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 254;

/** Only ever send people back to a page on this site. */
export const safePath = (next: unknown, fallback = '/dashboard') =>
  typeof next === 'string' && /^\/(?![/\\])[^\s\\]*$/.test(next) ? next : fallback;

/* Profile */

export const GENDERS = { female: 'Female', male: 'Male', private: 'Prefer not to say' } as const;
export const STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo',
  'Ekiti', 'Enugu', 'FCT Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara', 'Outside Nigeria',
] as const;
export const MIN_AGE = 13;
export const isPhone = (s: string) => /^\+?[\d\s()-]{7,20}$/.test(s);

/** Age on a given day from a yyyy-mm-dd date of birth, or null when the date is not a real one. */
export function ageOn(dob: string, today: Date) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const born = new Date(Date.UTC(y, mo - 1, d));
  if (born.getUTCFullYear() !== y || born.getUTCMonth() !== mo - 1 || born.getUTCDate() !== d) return null;
  const [ty, tm, td] = [today.getUTCFullYear(), today.getUTCMonth() + 1, today.getUTCDate()];
  return ty - y - (tm < mo || (tm === mo && td < d) ? 1 : 0);
}

const iso = (d: Date) => d.toISOString().slice(0, 10);
/** The latest date of birth the picker allows. */
export const latestBirthDate = (today = new Date()) => iso(new Date(Date.UTC(today.getUTCFullYear() - MIN_AGE, today.getUTCMonth(), today.getUTCDate())));

export type Details = { phone: string; dob: string; gender: string; location: string };
export function detailsProblem({ phone, dob, gender, location }: Details, today = new Date()): string | null {
  if (!isPhone(phone)) return 'Enter a phone number with digits only, for example 0800 000 0000.';
  const age = ageOn(dob, today);
  if (age === null) return 'Enter your date of birth.';
  if (age < MIN_AGE) return `You need to be at least ${MIN_AGE} to join the Academy.`;
  if (age > 100) return 'Check your date of birth. The year looks wrong.';
  if (!Object.hasOwn(GENDERS, gender)) return 'Choose an answer for gender. "Prefer not to say" is fine.';
  if (!(STATES as readonly string[]).includes(location)) return 'Choose the state you live in, or "Outside Nigeria".';
  return null;
}

/* Time, in Nigeria (UTC+1 all year, no daylight saving) */

export const LAGOS = 'Africa/Lagos';
export const lagosDay = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: LAGOS });
export const addDays = (day: string, n: number) => iso(new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000));

/** A tutor types a day and time as they read it in Nigeria. */
export function lagosTime(day: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const d = new Date(`${day}T${time}:00+01:00`);
  return Number.isNaN(d.getTime()) || iso(new Date(d.getTime() + 3_600_000)) !== day ? null : d;
}

/* Live classes */

export type LiveState = 'later' | 'soon' | 'live' | 'ended';
/** "soon" opens the join link 15 minutes before the start. */
export function liveState(starts: Date, minutes: number, now = new Date()): LiveState {
  const t = now.getTime();
  const s = starts.getTime();
  if (t >= s + minutes * 60_000) return 'ended';
  if (t >= s) return 'live';
  return t >= s - 15 * 60_000 ? 'soon' : 'later';
}
export const isMeetingLink = (s: string) => {
  try { return new URL(s).protocol === 'https:' && s.length <= 300; } catch { return false; }
};

/* Activity */

/** Days in a row with a finished lesson, counting back from today (or from yesterday, so a streak survives until bedtime). */
export function streak(days: ReadonlySet<string>, today: string) {
  let day = days.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (days.has(day)) { n++; day = addDays(day, -1); }
  return n;
}

/** Lessons finished on each of the last seven days, oldest first. */
export function lastWeek(counts: ReadonlyMap<string, number>, today: string) {
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6);
    return { day, label: new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }), count: counts.get(day) ?? 0 };
  });
}
