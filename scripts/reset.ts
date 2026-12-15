// Clears the practice database on this computer. It cannot touch an online one.
import { rm } from 'node:fs/promises';
import { DATA_DIR } from '../lib/db.ts';

if (process.env.DATABASE_URL) throw new Error('db:reset only works on the local practice database.');
await rm(DATA_DIR, { recursive: true, force: true });
console.log('Local practice data cleared. It is rebuilt the next time the Academy starts.');
