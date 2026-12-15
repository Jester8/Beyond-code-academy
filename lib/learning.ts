import { cache } from 'react';
import { db } from './db.ts';
import type { Course } from './rules.ts';

/** Every course with its outline. Lesson text is loaded separately, one lesson at a time. */
export const loadCourses = cache(async (): Promise<Course[]> => {
  const q = await db();
  const [courses, companions, lessons] = await Promise.all([
    q.query('select * from courses order by position'),
    q.query('select * from course_companions order by position'),
    q.query(`
      select m.course_code, m.id as module_id, m.position as module_position, m.title as module_title,
             l.id, l.position, l.title, l.minutes, l.video_id, l.video_channel,
             (l.video_id is not null or (l.body is not null and exists (select 1 from questions where lesson_id = l.id))) as ready
        from modules m left join lessons l on l.module_id = m.id
       order by m.course_code, m.position, l.position`),
  ]);
  return courses.map((c) => {
    const modules = new Map<string, Course['modules'][number]>();
    for (const r of lessons.filter((x) => x.course_code === c.code)) {
      const m: Course['modules'][number] = modules.get(r.module_id) ?? { id: r.module_id, position: r.module_position, title: r.module_title, lessons: [] };
      if (r.id) m.lessons.push({ id: r.id, position: r.position, title: r.title, minutes: r.minutes, ready: r.ready, video: r.video_id, channel: r.video_channel });
      modules.set(r.module_id, m);
    }
    return {
      code: c.code, kind: c.kind, category: c.category, title: c.title, summary: c.summary, outcomes: c.outcomes, weeks: c.weeks, free: c.free, status: c.status,
      companions: companions.filter((x) => x.course_code === c.code).map((x) => x.companion_code),
      modules: [...modules.values()],
    };
  });
});

export const findCourse = async (code: string) => (await loadCourses()).find((c) => c.code === code.toUpperCase());
export const companionsOf = async (c: Course) => {
  const all = await loadCourses();
  return c.companions.map((code) => all.find((x) => x.code === code)!);
};

export const enrolledCodes = cache(async (userId: string) => {
  const rows = await (await db()).query<{ course_code: string }>('select course_code from enrolments where user_id = $1', [userId]);
  return new Set(rows.map((r) => r.course_code));
});

export const doneLessons = cache(async (userId: string) => {
  const rows = await (await db()).query<{ lesson_id: string }>('select lesson_id from lesson_progress where user_id = $1', [userId]);
  return new Set(rows.map((r) => r.lesson_id));
});

/** When each lesson was finished, for the streak and the week chart. */
export const finishedOn = cache(async (userId: string) => {
  const rows = await (await db()).query<{ lesson_id: string; completed_at: string | Date }>('select lesson_id, completed_at from lesson_progress where user_id = $1', [userId]);
  return rows.map((r) => ({ lesson: r.lesson_id, at: new Date(r.completed_at) }));
});

export type LessonText = {
  body: string | null;
  video: { id: string; title: string; channel: string } | null;
  questions: { id: string; prompt: string; options: string[] }[];
};

/** The answers stay on the server: the page only receives the questions. */
export async function loadLesson(id: string): Promise<LessonText | null> {
  const q = await db();
  const [lesson] = await q.query('select body, video_id, video_title, video_channel from lessons where id = $1', [id]);
  if (!lesson || (!lesson.body && !lesson.video_id)) return null;
  const questions = await q.query('select id, prompt, options from questions where lesson_id = $1 order by position', [id]);
  return {
    body: lesson.body,
    video: lesson.video_id ? { id: lesson.video_id, title: lesson.video_title, channel: lesson.video_channel } : null,
    questions: questions as LessonText['questions'],
  };
}

export const openCohort = cache(async () =>
  (await (await db()).query<{ name: string; opens: string }>("select name, opens from cohorts where status = 'open' order by name limit 1"))[0]);
