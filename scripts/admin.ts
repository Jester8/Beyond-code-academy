// Makes an existing account a super admin:  npm run admin -- someone@example.com
import { setup } from '../lib/db.ts';

const email = process.argv[2];
if (!email) throw new Error('Add the email address: npm run admin -- someone@example.com');
const db = await setup();
const rows = await db.query("update users set role = 'admin' where lower(email) = lower($1) returning name", [email]);
console.log(rows.length ? `${rows[0].name} is now a super admin.` : 'No account uses that email. Sign up first, then run this again.');
await db.close();
