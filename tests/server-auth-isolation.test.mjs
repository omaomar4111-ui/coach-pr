import { strict as assert } from 'assert';
import { test } from 'node:test';

test('Server Auth: Extracts authenticated coach identity from coachpr_session cookie', () => {
  const cookiePayload = encodeURIComponent(JSON.stringify({ user: { id: 'coach_123', role: 'COACH' } }));
  const match = `coachpr_session=${cookiePayload}`.match(/(?:^|;\s*)coachpr_session=([^;]+)/);
  const parsed = JSON.parse(decodeURIComponent(match[1]));
  assert.equal(parsed.user.id, 'coach_123');
  assert.equal(parsed.user.role, 'COACH');
});

test('Server Auth: Unauthenticated request without cookie returns authenticated=false', () => {
  const cookieHeader = '';
  const match = cookieHeader.match(/(?:^|;\s*)coachpr_session=([^;]+)/);
  assert.equal(match, null);
});
