import { createHash, randomBytes } from 'node:crypto';

/**
 * Google sign-in (OpenID Connect, code flow with PKCE).
 * It switches on when GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set; until then the button explains that it is off.
 */
export const google = () => {
  const id = process.env.GOOGLE_CLIENT_ID?.trim();
  const secret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  return id && secret ? { id, secret } : null;
};

export const COOKIE = 'academy_google';
const b64 = (b: Buffer) => b.toString('base64url');

export function start(clientId: string, redirectUri: string) {
  const state = b64(randomBytes(24));
  const verifier = b64(randomBytes(48));
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: clientId, redirect_uri: redirectUri, response_type: 'code', scope: 'openid email profile',
    state, code_challenge: b64(createHash('sha256').update(verifier).digest()), code_challenge_method: 'S256', prompt: 'select_account',
  }).toString();
  return { url: url.toString(), state, verifier };
}

export type Claims = { iss?: string; aud?: string; exp?: number; email?: string; email_verified?: boolean | string; name?: string };

/**
 * The ID token comes straight from Google's token endpoint over TLS, so (per OpenID Connect) its signature
 * need not be checked again; the claims still must be for this app, unexpired and from Google.
 */
export function readIdToken(token: string, clientId: string, now = Date.now()): { email: string; name: string; verified: boolean } | null {
  let claims: Claims;
  try { claims = JSON.parse(Buffer.from(token.split('.')[1] ?? '', 'base64url').toString('utf8')); } catch { return null; }
  if (!['https://accounts.google.com', 'accounts.google.com'].includes(claims.iss ?? '')) return null;
  if (claims.aud !== clientId || !claims.exp || claims.exp * 1000 < now || !claims.email) return null;
  const email = claims.email.toLowerCase();
  return { email, name: (claims.name ?? '').trim().slice(0, 80) || email.split('@')[0], verified: claims.email_verified === true || claims.email_verified === 'true' };
}

/** Where Google sends people back. APP_URL wins, so it is right behind a proxy too. */
export const callbackUrl = (origin: string) => `${(process.env.APP_URL?.trim() || origin).replace(/\/$/, '')}/auth/google/callback`;
