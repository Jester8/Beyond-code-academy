import type { Db, Sql } from './db.ts';
import { cleanCode } from './rules.ts';

export type JoinResult = { ok: true } | { ok: false; error: string };
type Member = { id: string; email: string };

const TODAY = "(now() at time zone 'Africa/Lagos')::date";

async function whyNot(q: Sql, code: string, course: string, user: Member) {
  const [row] = await q.query(
    `select used_by, paused, course_code, email, coalesce(expires_on < ${TODAY}, false) as expired from promo_codes where code = $1`,
    [code],
  );
  if (!row) return 'We do not recognise that code. Check it against your email and try again.';
  if (row.used_by) return row.used_by === user.id ? 'You have already used this code for another course.' : 'This code has already been used.';
  if (row.paused) return 'This code is paused. Please contact the Academy team.';
  if (row.expired) return 'This code has expired.';
  if (row.email && row.email.toLowerCase() !== user.email.toLowerCase()) return 'This code was sent to a different email address. Sign in with that email to use it.';
  if (row.course_code && row.course_code !== course) return `This code is for ${row.course_code}.`;
  return 'This code could not be used. Please try again.';
}

/** Join a course, and the marketing and sales courses that come with it. A code is spent only if the place is saved. */
export async function joinCourse(db: Db, user: Member, courseCode: string, codeInput = ''): Promise<JoinResult> {
  class Refused extends Error {}
  try {
    await db.tx(async (q) => {
      const [course] = await q.query("select code, free from courses where code = $1 and status = 'open'", [courseCode]);
      if (!course) throw new Refused('This course is not open yet.');
      const [already] = await q.query('select 1 from enrolments where user_id = $1 and course_code = $2', [user.id, courseCode]);
      if (already) return;

      let code: string | null = null;
      if (!course.free) {
        code = cleanCode(codeInput);
        if (!code) throw new Refused('Enter your promo code to join.');
        const used = await q.query(
          `update promo_codes set used_by = $2, used_at = now()
            where code = $1 and used_by is null and not paused
              and (expires_on is null or expires_on >= ${TODAY})
              and (email is null or lower(email) = lower($3))
              and (course_code is null or course_code = $4)
          returning code`,
          [code, user.id, user.email, courseCode],
        );
        if (!used.length) throw new Refused(await whyNot(q, code, courseCode, user));
      }

      const [cohort] = await q.query("select id from cohorts where status = 'open' order by name limit 1");
      if (!cohort && !course.free) throw new Refused('No cohort is open right now.');
      await q.query(
        `insert into enrolments (user_id, course_code, cohort_id, promo_code) values ($1, $2, $3, $4) on conflict do nothing`,
        [user.id, courseCode, cohort?.id ?? null, code],
      );
      // a companion the student already takes is left as it is, so their progress counts
      await q.query(
        `insert into enrolments (user_id, course_code, cohort_id)
         select $1, companion_code, $3 from course_companions where course_code = $2 on conflict do nothing`,
        [user.id, courseCode, cohort?.id ?? null],
      );
      await q.query('delete from waiting_list where user_id = $1 and course_code = $2', [user.id, courseCode]);
    });
    return { ok: true };
  } catch (err) {
    if (err instanceof Refused) return { ok: false, error: err.message };
    throw err;
  }
}
