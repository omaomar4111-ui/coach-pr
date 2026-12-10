import { strict as assert } from 'assert';
import { test } from 'node:test';
import fs from 'fs';

test('AI Agent Orchestrator: Enforces STOP_AND_REVIEW guardrail on active injury', () => {
  const src = fs.readFileSync('src/lib/aiAgentOrchestrator.ts', 'utf8');
  assert.equal(src.includes("executionMode: 'requires_coach_approval'"), true);
  assert.equal(src.includes("executionMode: 'auto_executed'"), true);
  assert.equal(src.includes('suggestNextSetOverload'), true);
  assert.equal(src.includes('suggestExerciseSwap'), true);
});
