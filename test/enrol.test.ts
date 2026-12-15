import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { type Db, openLocal, prepare } from '../lib/db.ts';
import { joinCourse } from '../lib/enrol.ts';

let db: Db;
before(async () => { db = await prepare(await openLocal()); });
after(() => db.close());
beforeEach(async () => { await db.query('delete from users'); await db.query('delete from promo_codes'); });

const person = async (name: string) => (await db.query<{ id: string; email: string }>('insert into users (name, email) values ($1, $2) returning id, email', [name, `${name}@example.test`]))[0];
const code = (value: string, extra = '') => db.query(`insert into promo_codes (code${extra && `, ${extra.split('=')[0]}`}) values ('${value}'${extra && `, ${extra.split('=')[1]}`})`);
const courses = async (id: string) => (await db.query('select course_code from enrolments where user_id = $1 order by 1', [id])).map((r) => r.course_code);
const refused = async (p: ReturnType<typeof joinCourse>, why: RegExp) => { const r = await p; assert.equal(r.ok, false); assert.match(r.ok ? '' : r.error, why); };

test('a code opens the tech course with its marketing and sales courses', async () => {
  const ada = await person('ada');
  await code('BC27-AAAA-2222');
  assert.deepEqual(await joinCourse(db, ada, 'DA101', 'bc27 aaaa 2222'), { ok: true });
  assert.deepEqual(await courses(ada.id), ['DA101', 'MK101', 'SL101']);
});

test('a tech course needs a code, a free course does not', async () => {
  const ada = await person('ada');
  await refused(joinCourse(db, ada, 'DA101'), /Enter your promo code/);
  await refused(joinCourse(db, ada, 'DA101', 'BC27-NOPE-NOPE'), /do not recognise/);
  assert.deepEqual(await joinCourse(db, ada, 'MK101'), { ok: true });
  assert.deepEqual(await courses(ada.id), ['MK101']);
});

test('a code works once, even when two people use it together', async () => {
  const [ada, tunde] = [await person('ada'), await person('tunde')];
  await code('BC27-AAAA-2222');
  const results = await Promise.all([joinCourse(db, ada, 'DA101', 'BC27-AAAA-2222'), joinCourse(db, tunde, 'FE101', 'BC27-AAAA-2222')]);
  assert.equal(results.filter((r) => r.ok).length, 1);
  assert.equal((await db.query('select * from enrolments where promo_code is not null')).length, 1);
});

test('expired, paused and personal codes are refused with a clear reason, and are not spent', async () => {
  const ada = await person('ada');
  await code('BC27-EXPD-2222', "expires_on='2020-01-01'");
  await code('BC27-PAUS-2222', 'paused=true');
  await code('BC27-MAIL-2222', "email='someone@else.test'");
  await code('BC27-FEND-2222', "course_code='FE101'");
  await refused(joinCourse(db, ada, 'DA101', 'BC27-EXPD-2222'), /expired/);
  await refused(joinCourse(db, ada, 'DA101', 'BC27-PAUS-2222'), /paused/);
  await refused(joinCourse(db, ada, 'DA101', 'BC27-MAIL-2222'), /different email/);
  await refused(joinCourse(db, ada, 'DA101', 'BC27-FEND-2222'), /for FE101/);
  assert.equal((await db.query('select * from promo_codes where used_by is not null')).length, 0);
  assert.deepEqual(await courses(ada.id), []);
});

test('joining twice does not spend a second code, and a closed course is refused', async () => {
  const ada = await person('ada');
  await code('BC27-AAAA-2222'); await code('BC27-BBBB-2222');
  await joinCourse(db, ada, 'DA101', 'BC27-AAAA-2222');
  assert.deepEqual(await joinCourse(db, ada, 'DA101', 'BC27-BBBB-2222'), { ok: true });
  assert.equal((await db.query('select * from promo_codes where used_by is not null')).length, 1);
  await db.query("update courses set status = 'draft' where code = 'PD101'");
  await refused(joinCourse(db, ada, 'PD101'), /not open/);
  await db.query("update courses set status = 'open' where code = 'PD101'");
});

test('preparing the database again keeps tutor edits', async () => {
  await db.query("update courses set title = 'Edited' where code = 'AI101'");
  await prepare(db as never);
  assert.equal((await db.query("select title from courses where code = 'AI101'"))[0].title, 'Edited');
});
