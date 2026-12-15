import type { Db } from '../lib/db.ts';
import { COURSES } from './catalogue.ts';
import { COHORT, type DraftCourse } from './content.ts';
import VIDEOS from './videos.json' with { type: 'json' };

const videos = VIDEOS as unknown as Record<string, [title: string, channel: string, seconds: number]>;

/** A tech course runs as long as its longer lane, plus a week for the exam and project. */
function weeks(c: DraftCourse) {
  if (c.kind !== 'tech') return c.modules.length;
  const sell = (c.companions ?? []).reduce((n, code) => n + (COURSES.find((x) => x.code === code)?.modules.length ?? 0), 0);
  return Math.max(c.modules.length, sell) + 1;
}

/** Adds courses that are not in the database yet. Never overwrites a course a tutor may have edited. */
export async function seedCourses(db: Db) {
  await db.tx(async (q) => {
    const added = new Set<string>();
    for (const [i, c] of COURSES.entries()) {
      const rows = await q.query(
        `insert into courses (code, position, kind, category, title, summary, outcomes, weeks, free, status)
         values ($1, $2, $3, $4, $5, $6, $7::text::jsonb, $8, $9, $10) on conflict do nothing returning code`,
        [c.code, i, c.kind, c.category, c.title, c.summary, JSON.stringify(c.outcomes), weeks(c), c.free, c.open ? 'open' : 'draft'],
      );
      if (rows.length) added.add(c.code);
    }
    for (const c of COURSES.filter((x) => added.has(x.code))) {
      for (const [i, code] of (c.companions ?? []).entries()) {
        await q.query('insert into course_companions values ($1, $2, $3)', [c.code, code, i]);
      }
      for (const [i, m] of c.modules.entries()) {
        const [mod] = await q.query('insert into modules (course_code, position, title) values ($1, $2, $3) returning id', [c.code, i + 1, m.title]);
        for (const [j, l] of m.lessons.entries()) {
          if (typeof l !== 'string' && 'video' in l) {
            const found = videos[l.video];
            if (!found) throw new Error(`Video ${l.video} in ${c.code} is not in db/videos.json`);
            const [original, channel, seconds] = found;
            await q.query(
              'insert into lessons (module_id, position, title, minutes, video_id, video_title, video_channel) values ($1, $2, $3, $4, $5, $6, $7)',
              [mod.id, j + 1, l.title, Math.max(1, Math.round(seconds / 60)), l.video, original, channel],
            );
            continue;
          }
          const draft = typeof l === 'string' ? { title: l, minutes: 10, body: null, quiz: [] } : l;
          const [lesson] = await q.query(
            'insert into lessons (module_id, position, title, minutes, body) values ($1, $2, $3, $4, $5) returning id',
            [mod.id, j + 1, draft.title, draft.minutes, draft.body],
          );
          for (const [k, [prompt, options, answer, why]] of draft.quiz.entries()) {
            await q.query(
              'insert into questions (lesson_id, position, prompt, options, answer, why) values ($1, $2, $3, $4::text::jsonb, $5, $6)',
              [lesson.id, k + 1, prompt, JSON.stringify(options), answer, why],
            );
          }
        }
      }
    }
    await q.query('insert into cohorts (name, opens) values ($1, $2) on conflict do nothing', [COHORT.name, COHORT.opens]);
  });
}