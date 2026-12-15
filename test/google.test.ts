import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { readIdToken, start } from '../lib/google.ts';

const ID = 'app.apps.googleusercontent.com';
const NOW = 1_800_000_000_000;
const token = (claims: object) => `x.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.sig`;
const good = { iss: 'https://accounts.google.com', aud: ID, exp: NOW / 1000 + 600, email: 'Ada@Example.com', email_verified: true, name: 'Ada Obi' };

test('Google: a fresh token for this app gives the person', () => {
  assert.deepEqual(readIdToken(token(good), ID, NOW), { email: 'ada@example.com', name: 'Ada Obi', verified: true });
});

test('Google: tokens for another app, expired, or not from Google are refused', () => {
  assert.equal(readIdToken(token({ ...good, aud: 'someone-else' }), ID, NOW), null);
  assert.equal(readIdToken(token({ ...good, exp: NOW / 1000 - 1 }), ID, NOW), null);
  assert.equal(readIdToken(token({ ...good, iss: 'https://evil.example' }), ID, NOW), null);
  assert.equal(readIdToken('not-a-token', ID, NOW), null);
});

test('Google: an unconfirmed email is reported, and a missing name falls back to the email', () => {
  assert.deepEqual(readIdToken(token({ ...good, email_verified: false, name: undefined }), ID, NOW), { email: 'ada@example.com', name: 'ada', verified: false });
});

test('Google: the sign-in link uses PKCE and a fresh state each time', () => {
  const a = start(ID, 'http://localhost:3100/auth/google/callback');
  const b = start(ID, 'http://localhost:3100/auth/google/callback');
  const url = new URL(a.url);
  assert.equal(url.origin + url.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
  assert.equal(url.searchParams.get('state'), a.state);
  assert.equal(url.searchParams.get('code_challenge'), createHash('sha256').update(a.verifier).digest('base64url'));
  assert.notEqual(a.state, b.state);
});
