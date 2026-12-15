import type { Metadata } from 'next';
import { setCourseStatus } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { CodeTile } from '@/components/course-card';
import { db } from '@/lib/db';
import { loadCourses, openCohort } from '@/lib/learning';
import { publishProblems } from '@/lib/rules';
import { requireAdmin } from '@/lib/session';

export const metadata: Metadata = { title: 'Admin' };

export default async function Admin() {
  await requireAdmin();
  const q = await db();
  const [courses, cohort, [n], counts] = await Promise.all([
    loadCourses(), openCohort(),
    q.query(`select
      (select count(*)::int from users where role = 'student') as students,
      (select count(distinct user_id)::int from lesson_progress where completed_at > now() - interval '7 days') as active,
      (select count(*)::int from promo_codes where used_by is not null) as used,
      (select count(*)::int from promo_codes) as codes,
      (select count(distinct user_id)::int from waiting_list) as waiting`),
    q.query('select course_code, count(*)::int as n from enrolments group by course_code'),
  ]);
  const students = (code: string) => counts.find((c) => c.course_code === code)?.n ?? 0;
  return (
    <>
      <h1 className="text-4xl font-extrabold">{cohort?.name ?? 'No open cohort'}</h1>
      {cohort && <p className="mt-1 text-muted">Opens {cohort.opens}</p>}
      <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-4">
        {[['Students', n.students], ['Finished a lesson this week', n.active], ['Codes used', `${n.used} of ${n.codes}`], ['On a waiting list', n.waiting]].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end bg-white p-5"><dt className="mt-1 text-sm text-muted">{label}</dt><dd className="text-3xl font-extrabold tabular-nums">{value}</dd></div>
        ))}
      </dl>
      <h2 className="mt-12 text-2xl font-extrabold">Courses</h2>
      <ul className="mt-4 grid gap-3">
        {courses.map((c) => {
          const all = c.modules.flatMap((m) => m.lessons);
          const problems = publishProblems(c);
          const open = c.status === 'open';
          return (
            <li key={c.code} className="sheet grid items-center gap-x-6 gap-y-3 p-5 md:grid-cols-[110px_1fr_auto]">
              <div><CodeTile course={c} /></div>
              <div>
                <h3 className="text-lg font-extrabold">{c.title}</h3>
                <p className="text-[15px] text-muted">
                  {students(c.code)} {students(c.code) === 1 ? 'student' : 'students'}, {all.filter((l) => l.ready).length} of {all.length} lessons ready{c.companions.length > 0 && `, comes with ${c.companions.join(' and ')}`}
                </p>
                {!open && problems.length > 0 && <p className="mt-1 text-[15px] font-semibold text-tangerine-deep">Cannot open yet. {problems.join(' ')}</p>}
              </div>
              <div className="flex items-center gap-5">
                <span className={`rounded px-2.5 py-1 text-sm font-bold ${open ? 'bg-lime-soft text-lime-deep' : 'bg-paper text-muted'}`}>{open ? 'Open' : 'Draft'}</span>
                {(open || !problems.length) && (
                  <ActionForm action={setCourseStatus} submit={open ? 'Close to new students' : 'Open'} quiet>
                    <input type="hidden" name="course" value={c.code} /><input type="hidden" name="status" value={open ? 'draft' : 'open'} />
                  </ActionForm>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
