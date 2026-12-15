import { setup } from '../lib/db.ts';

const db = await setup();
const [{ n }] = await db.query('select count(*)::int as n from courses');
console.log(`Database ready with ${n} courses.`);
await db.close();
