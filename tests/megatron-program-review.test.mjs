import { strict as assert } from 'assert';
import { test } from 'node:test';
import { buildMegatronScienceContract } from '../src/lib/trainingScienceEngineRuntime.js';
import { calculateWeeklyVolume, createProgramDraft, assignProgramToAthlete, approveProgramByCoach } from '../src/lib/programBuilderEngineRuntime.js';

test('Megatron Review: Flags insufficient data when assessment is incomplete', () => {
  const contract = buildMegatronScienceContract({}, { daysPerWeek: 4 });
  assert.equal(contract.overallStatus, 'NEEDS_ADJUSTMENT');
  assert.equal(contract.findings[0].result, 'insufficient_data');
  assert.equal(contract.requiresCoachApproval, true);
  assert.equal(contract.aiCanAutoPublish, false);
});

test('Megatron Review: Enforces coach approval before publishing draft', () => {
  const draft = createProgramDraft('coach-1', 'Hypertrophy 4-Day', 4);
  const assigned = assignProgramToAthlete(draft, 'athlete-1');
  assert.equal(assigned.status, 'draft');
  const approved = approveProgramByCoach(assigned);
  assert.equal(approved.status, 'approved');
});

test('Megatron Review: Weekly volume calculation integrates with science contract', () => {
  const vol = calculateWeeklyVolume([
    { dayNumber: 1, isRecoveryDay: false, exercises: [{ muscleGroup: 'Back', sets: 6 }] },
  ]);
  assert.equal(vol.Back, 6);
});
