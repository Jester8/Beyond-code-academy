/**
 * Every course, built straight from the files in db/ when the site is built. There is no
 * database: what students do is saved in their own browser (lib/store.ts).
 */
import { COURSES } from '../db/catalogue.ts';
import { COHORT as OPEN_COHORT, type DraftCourse } from '../db/content.ts';
import VIDEOS from '../db/videos.json' with { type: 'json' };
import type { Course, Lesson } from './rules.ts';

const videos = VIDEOS as unknown as Record<string, [title: string, channel: string, seconds: number]>;

export type Question = { id: string; prompt: string; options: string[]; answer: number; why: string };
export type LessonText = {
  body: string | null;
  video: { id: string; title: string; channel: string } | null;
  questions: Question[];
};

/** A tech course runs as long as its longer lane, plus a week for the exam and project. */
function weeks(c: DraftCourse) {
  if (c.kind !== 'tech') return c.modules.length;
  const sell = (c.companions ?? []).reduce((n, code) => n + (COURSES.find((x) => x.code === code)?.modules.length ?? 0), 0);
  return Math.max(c.modules.length, sell) + 1;
}

const TEXT = new Map<string, LessonText>();

function build(c: DraftCourse): Course {
  return {
    code: c.code, kind: c.kind, category: c.category, title: c.title, summary: c.summary, outcomes: c.outcomes,
    weeks: weeks(c), free: c.free, status: c.open ? 'open' : 'draft', companions: c.companions ?? [],
    modules: c.modules.map((m, i) => ({
      id: `${c.code}-${i + 1}`, position: i + 1, title: m.title,
      lessons: m.lessons.map((l, j): Lesson => {
        const id = `${c.code}-${i + 1}-${j + 1}`;
        const base = { id, position: j + 1 };
        if (typeof l !== 'string' && 'video' in l) {
          const found = videos[l.video];
          if (!found) throw new Error(`Video ${l.video} in ${c.code} is not in db/videos.json`);
          const [original, channel, seconds] = found;
          TEXT.set(id, { body: null, video: { id: l.video, title: original, channel }, questions: [] });
          return { ...base, title: l.title, minutes: Math.max(1, Math.round(seconds / 60)), ready: true, video: l.video, channel };
        }
        if (typeof l === 'string') return { ...base, title: l, minutes: 10, ready: false, video: null, channel: null };
        TEXT.set(id, {
          body: l.body, video: null,
          questions: l.quiz.map(([prompt, options, answer, why], k) => ({ id: `${id}-q${k + 1}`, prompt, options, answer, why })),
        });
        return { ...base, title: l.title, minutes: l.minutes, ready: !!l.body && l.quiz.length > 0, video: null, channel: null };
      }),
    })),
  };
}

export const ALL_COURSES: Course[] = COURSES.map(build);
export const OPEN_COURSES = ALL_COURSES.filter((c) => c.status === 'open');
export const COHORT = OPEN_COHORT;

export const findCourse = (code: string) => ALL_COURSES.find((c) => c.code === code.toUpperCase());
export const companionsOf = (c: Course) => c.companions.map((code) => findCourse(code)!).filter(Boolean);
export const lessonText = (id: string) => TEXT.get(id) ?? null;

/** Where a lesson lives, as /learn/CODE/week-lesson. */
export const lessonPath = (c: Course, lessonId: string) => {
  const m = c.modules.find((x) => x.lessons.some((l) => l.id === lessonId))!;
  return `/learn/${c.code}/${m.position}-${m.lessons.find((l) => l.id === lessonId)!.position}`;
};
