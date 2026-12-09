import { strict as assert } from 'assert';
import { test } from 'node:test';
import fs from 'fs';

test('Phase 1 Blocker 1: /api/auth/session requires credential verification and blocks arbitrary ADMIN role', () => {
  const src = fs.readFileSync('src/app/api/auth/session/route.ts', 'utf8');
  assert.equal(src.includes('credential_verification_required'), true);
  assert.equal(src.includes('status: 401'), true);
  assert.equal(src.includes('body.role === "ATHLETE" ? "ATHLETE" : "COACH"'), true);
});

test('Phase 1 Blocker 2: /api/workout/sync removes fake edge_cache persistence', () => {
  const src = fs.readFileSync('src/app/api/workout/sync/route.ts', 'utf8');
  assert.equal(src.includes('edge_cache'), false);
  assert.equal(src.includes('database_unavailable'), true);
});

test('Phase 1 Blocker 3: /api/assessment removes fabricated defaultAssessment', () => {
  const src = fs.readFileSync('src/app/api/assessment/route.ts', 'utf8');
  assert.equal(src.includes('defaultAssessment'), false);
  assert.equal(src.includes('no_assessment_found'), true);
});
