import type { Metadata } from 'next';
import { createCodes, toggleCode } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { db } from '@/lib/db';
import { loadCourses } from '@/lib/learning';
import { requireAdmin } from '@/lib/session';

export const metadata: Metadata = { title: 'Promo codes' };

export default async function Codes() {
  await requireAdmin();
  const [rows, courses] = await Promise.all([
    (await db()).query(`
      select p.code, p.email, p.course_code, p.paused, to_char(p.expires_on, 'FMDD Mon YYYY') as expires,
             coalesce(p.expires_on < (now() at time zone 'Africa/Lagos')::date, false) as expired, u.name as used_by
        from promo_codes p left join users u on u.id = p.used_by order by p.created_at desc, p.code limit 500`),
    loadCourses(),
  ]);
  const state = (r: (typeof rows)[number]) => (r.used_by ? 'Used' : r.paused ? 'Paused' : r.expired ? 'Expired' : 'Ready');
  return (
    <div className="grid gap-10 lg:grid-cols-[360px_1fr]">
      <section>
        <h1 className="text-3xl font-extrabold">Promo codes</h1>
        <p className="mt-2 text-muted">Each code works once, for one tech course and the courses that come with it.</p>
        <ActionForm action={createCodes} submit="Create codes" className="sheet mt-6 grid gap-5 p-6">
          <div><label className="label" htmlFor="emails">Emails, one per line</label><textarea id="emails" name="emails" rows={5} className="field py-3" aria-describedby="emails-help" /><p id="emails-help" className="mt-1.5 text-sm text-muted">Makes one personal code for each email. Leave empty for codes anyone can use.</p></div>
          <div><label className="label" htmlFor="count">How many, if there are no emails</label><input id="count" name="count" type="number" min={1} max={500} defaultValue={10} className="field" /></div>
          <div><label className="label" htmlFor="course">Course</label><select id="course" name="course" className="field"><option value="">Any tech course</option>{courses.filter((c) => c.kind === 'tech' && !c.free).map((c) => <option key={c.code} value={c.code}>{c.code} {c.title}</option>)}</select></div>
          <div><label className="label" htmlFor="expires">Last day it works</label><input id="expires" name="expires" type="date" className="field" /></div>
        </ActionForm>
      </section>
      <section className="min-w-0" aria-label="All codes">
        {rows.length === 0 ? <p className="sheet p-8 text-muted">No codes yet. Create the first ones for people checked in at the event.</p> : (
          <div className="sheet overflow-x-auto" tabIndex={0}>
            <table className="w-full min-w-[640px] text-left text-[15px]">
              <thead className="border-b border-line text-sm"><tr>{['Code', 'For', 'Ends', 'Status', ''].map((h, i) => <th key={i} scope="col" className="px-4 py-3 font-bold">{h || <span className="sr-only">Change</span>}</th>)}</tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.code} className="border-b border-line last:border-0">
                    <td className="whitespace-nowrap px-4 py-2 font-code font-bold">{r.code}</td>
                    <td className="px-4 py-2">{r.email ?? 'Anyone'}{r.course_code && `, ${r.course_code}`}</td>
                    <td className="whitespace-nowrap px-4 py-2">{r.expires ?? 'No end date'}</td>
                    <td className="px-4 py-2 font-semibold">{state(r)}{r.used_by && <span className="font-normal text-muted"> by {r.used_by}</span>}</td>
                    <td className="px-4 py-2">{!r.used_by && <ActionForm action={toggleCode} submit={r.paused ? 'Resume' : 'Pause'} quiet><input type="hidden" name="code" value={r.code} /></ActionForm>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
