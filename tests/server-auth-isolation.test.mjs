import { strict as assert } from 'assert';
import { test } from 'node:test';
import { signSessionToken, verifySessionToken } from '../src/lib/serverAuthRuntime.js';

test('Server Auth: Valid HMAC-signed session token is verified', () => {
  const token = signSessionToken({ userId: 'coach_123', role: 'COACH' });
  const session = verifySessionToken(token);
  assert.equal(session.authenticated, true);
  assert.equal(session.userId, 'coach_123');
  assert.equal(session.role, 'COACH');
});

test('Server Auth: Unsigned plain JSON cookie is rejected', () => {
  const plainJson = JSON.stringify({ user: { id: 'coach_123', role: 'COACH' } });
  const session = verifySessionToken(plainJson);
  assert.equal(session.authenticated, false);
  assert.equal(session.userId, null);
});

test('Server Auth: Tampered payload is rejected', () => {
  const token = signSessionToken({ userId: 'coach_123', role: 'COACH' });
  const [, sig] = token.split('.');
  const forgedPayload = Buffer.from(JSON.stringify({ userId: 'admin_999', role: 'ADMIN', exp: 9999999999 })).toString('base64url');
  const session = verifySessionToken(`${forgedPayload}.${sig}`);
  assert.equal(session.authenticated, false);
  assert.equal(session.userId, null);
});

test('Server Auth: Expired session token is rejected', () => {
  const token = signSessionToken({ userId: 'coach_123', role: 'COACH', ttlSeconds: -10 });
  const session = verifySessionToken(token);
  assert.equal(session.authenticated, false);
  assert.equal(session.userId, null);
});
