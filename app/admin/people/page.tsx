import type { Metadata } from 'next';
import { updatePerson } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/session';

export const metadata: Metadata = { title: 'People' };
const ROLE: Record<string, string> = { student: 'Student', tutor: 'Tutor', admin: 'Super admin' };

export default async function People({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const admin = await requireAdmin();
  const search = ((await searchParams).q ?? '').trim().slice(0, 80);
  const people = await (await db()).query(`
    select u.id, u.name, u.email, u.phone, u.role, u.status,
           (select string_agg(course_code, ', ' order by course_code) from enrolments e where e.user_id = u.id) as courses,
           (select count(*)::int from lesson_progress p where p.user_id = u.id) as lessons
      from users u where $1 = '' or position(lower($1) in lower(u.name || ' ' || u.email)) > 0
     order by u.created_at desc limit 200`, [search]);
  const change = (id: string, to: string, label: string) => (
    <ActionForm action={updatePerson} submit={label} quiet><input type="hidden" name="id" value={id} /><input type="hidden" name="change" value={to} /></ActionForm>
  );
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="text-3xl font-extrabold">People</h1>
        <form role="search" className="flex gap-2"><label className="sr-only" htmlFor="q">Find by name or email</label><input id="q" name="q" defaultValue={search} placeholder="Name or email" className="field mt-0" /><button className="btn-quiet">Find</button></form>
      </div>
      {people.length === 0 ? <p className="sheet mt-6 p-8 text-muted">Nobody matches “{search}”. Try part of the name or email.</p> : (
        <ul className="mt-6 grid gap-3">
          {people.map((p) => (
            <li key={p.id} className="sheet flex flex-wrap items-center justify-between gap-x-8 gap-y-2 p-5">
              <div className="min-w-0">
                <h2 className="text-lg font-extrabold">{p.name} <span className="ml-1 text-sm font-semibold text-muted">{ROLE[p.role]}{p.status === 'suspended' && ', suspended'}</span></h2>
                <p className="break-words text-[15px] text-muted">{p.email}{p.phone && `, ${p.phone}`}</p>
                {p.role === 'student' && <p className="mt-1 text-[15px]">{p.courses ? `${p.courses}. ${p.lessons} ${p.lessons === 1 ? 'lesson' : 'lessons'} finished.` : 'Has not joined a course yet.'}</p>}
              </div>
              {p.id !== admin.id && p.role !== 'admin' && (
                <div className="flex gap-6">
                  {p.role === 'student' ? change(p.id, 'tutor', 'Make tutor') : change(p.id, 'student', 'Make student')}
                  {p.status === 'active' ? change(p.id, 'suspend', 'Suspend') : change(p.id, 'restore', 'Restore')}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
