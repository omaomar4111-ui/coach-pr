import { strict as assert } from 'assert';
import { test } from 'node:test';
import fs from 'fs';

test('Critical Fix 1: MegatronBuilderBridge does not contain hardcoded coach-1 or client-1', () => {
  const src = fs.readFileSync('src/components/MegatronBuilderBridge.tsx', 'utf8');
  assert.equal(src.includes("'coach-1'"), false);
  assert.equal(src.includes("'client-1'"), false);
});

test('Critical Fix 2: Coach Attention API does not return hardcoded sample c-1/c-2 alerts', () => {
  const src = fs.readFileSync('src/app/api/coach/attention/route.ts', 'utf8');
  assert.equal(src.includes("'c-1'"), false);
  assert.equal(src.includes("'c-2'"), false);
  assert.equal(src.includes('supabase_not_configured'), true);
});

test('Critical Fix 3: Program Review API explicitly declares deterministic_only when GEMINI_API_KEY is absent', () => {
  const src = fs.readFileSync('src/app/api/ai/program-review/route.ts', 'utf8');
  assert.equal(src.includes('deterministic_only'), true);
  assert.equal(src.includes('creditsConsumed: 0'), true);
});
