import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { seedCourses } from '../db/seed.ts';
import { seedDemo } from '../db/demo.ts';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = Record<string, any>;
export type Sql = { query<T = Row>(text: string, params?: unknown[]): Promise<T[]> };
export type Db = Sql & { tx<T>(fn: (q: Sql) => Promise<T>): Promise<T>; close(): Promise<void> };

const root = process.cwd();
export const DATA_DIR = path.join(root, '.data', 'academy');

/** Postgres in production; the same Postgres, embedded, on your own computer. */
async function connect(): Promise<Db & { exec(sql: string): Promise<void> }> {
  if (process.env.DATABASE_URL) {
    const { default: postgres } = await import('postgres');
    const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 10 });
    const wrap = (s: typeof sql): Sql => ({
      query: async <T,>(text: string, params: unknown[] = []) => (await s.unsafe(text, params as never[])) as unknown as T[],
    });
    return {
      ...wrap(sql),
      tx: (fn) => sql.begin((s) => fn(wrap(s as unknown as typeof sql))) as never,
      exec: async (text) => { await sql.unsafe(text); },
      close: () => sql.end(),
    };
  }
  if (process.env.VERCEL) throw new Error('Set DATABASE_URL before putting the Academy online.');
  return openLocal(DATA_DIR);
}

export async function openLocal(dir?: string) {
  const { PGlite } = await import('@electric-sql/pglite');
  if (dir) await mkdir(path.dirname(dir), { recursive: true });
  const pg = dir ? new PGlite(dir) : new PGlite();
  return {
    query: async <T = Row,>(text: string, params: unknown[] = []) => (await pg.query<T>(text, params)).rows,
    tx: <T,>(fn: (q: Sql) => Promise<T>) =>
      pg.transaction((t) => fn({ query: async <R = Row,>(text: string, params: unknown[] = []) => (await t.query<R>(text, params)).rows })) as Promise<T>,
    exec: async (text: string) => { await pg.exec(text); },
    close: () => pg.close(),
  };
}

export async function prepare(db: Db & { exec(sql: string): Promise<void> }, { demo = false } = {}) {
  await db.exec(await readFile(path.join(root, 'db', 'schema.sql'), 'utf8'));
  await seedCourses(db);
  if (demo) await seedDemo(db);
  return db as Db;
}

const store = globalThis as unknown as { academyDb?: Promise<Db> };

export function db(): Promise<Db> {
  store.academyDb ??= (async () => {
    const conn = await connect();
    // online, `npm run db:setup` prepares the database once; locally it happens on first use
    return process.env.DATABASE_URL ? conn : prepare(conn, { demo: true });
  })().catch((err) => {
    store.academyDb = undefined;
    throw err;
  });
  return store.academyDb;
}

export async function setup() {
  return prepare(await connect(), { demo: !process.env.DATABASE_URL });
}
