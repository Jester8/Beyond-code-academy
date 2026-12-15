import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const N = 2 ** 15;
const derive = (password: string, salt: Buffer, n: number) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize('NFKC'), salt, 32, { N: n, r: 8, p: 1, maxmem: 256 * n * 8 }, (err, key) => (err ? reject(err) : resolve(key))));

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return ['scrypt', N, salt.toString('base64url'), (await derive(password, salt, N)).toString('base64url')].join('$');
}

// compared against when the email is unknown, so both cases take the same time
const NOBODY = ['scrypt', N, randomBytes(16).toString('base64url'), randomBytes(32).toString('base64url')].join('$');

export async function checkPassword(password: string, stored: string | null | undefined) {
  const [, n, salt, key] = (stored ?? NOBODY).split('$');
  const expected = Buffer.from(key, 'base64url');
  const actual = await derive(password, Buffer.from(salt, 'base64url'), Number(n));
  return timingSafeEqual(actual, expected) && Boolean(stored);
}

export const newToken = () => randomBytes(32).toString('base64url');
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
