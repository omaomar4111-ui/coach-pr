import { strict as assert } from 'assert';
import { test } from 'node:test';
import {
  NASM_OPT_RULES,
  FST7_RULE,
  selectNasmOptPhase,
  evaluateProgramAgainstScience,
  buildMegatronScienceContract,
} from '../src/lib/trainingScienceEngineRuntime.js';

test('Training Science: All 5 NASM OPT phases are versioned and source-attributed', () => {
  for (let p = 1; p <= 5; p++) {
    assert.ok(NASM_OPT_RULES[p], `Phase ${p} must exist`);
    assert.equal(NASM_OPT_RULES[p].version, '1.0.0');
    assert.equal(NASM_OPT_RULES[p].evidenceStatus, 'verified_methodology');
    assert.ok(NASM_OPT_RULES[p].sourceReferences.length > 0);
  }
});

test('Training Science: Deterministic NASM OPT phase selection', () => {
  assert.equal(selectNasmOptPhase({ level: 'beginner', goal: 'hypertrophy' }).phase, 1);
  assert.equal(selectNasmOptPhase({ level: 'intermediate', goal: 'fat_loss' }).phase, 2);
  assert.equal(selectNasmOptPhase({ level: 'intermediate', goal: 'hypertrophy' }).phase, 3);
  assert.equal(selectNasmOptPhase({ level: 'intermediate', goal: 'strength' }).phase, 4);
  assert.equal(selectNasmOptPhase({ level: 'advanced', goal: 'power' }).phase, 5);
  assert.equal(selectNasmOptPhase({ level: 'intermediate', goal: 'power', coachPreferredPhase: 5 }).phase, 3);
});

test('Training Science: FST-7 rejected for beginners or active injuries', () => {
  const beginnerFindings = evaluateProgramAgainstScience(
    { usesFst7: true },
    { level: 'beginner', goal: 'hypertrophy' }
  );
  const fst7Fail = beginnerFindings.find(f => f.ruleId === FST7_RULE.id);
  assert.equal(fst7Fail?.result, 'fail');
  assert.equal(fst7Fail?.severity, 'critical');
});

test('Training Science: Missing assessment inputs return insufficient_data', () => {
  const findings = evaluateProgramAgainstScience({ daysPerWeek: 4 }, {});
  assert.equal(findings[0].result, 'insufficient_data');
  assert.equal(findings[0].confidence, 'insufficient_data');
});

test('Training Science: Schedule conflict & equipment incompatibility flagged', () => {
  const findings = evaluateProgramAgainstScience(
    { daysPerWeek: 6, requiredEquipment: ['barbell'] },
    { level: 'intermediate', goal: 'hypertrophy', availableDays: 4, facilityType: 'dumbbells_only' }
  );
  assert.equal(findings.find(f => f.ruleId === 'SCI_FREQ_ALIGNMENT')?.result, 'fail');
  assert.equal(findings.find(f => f.ruleId === 'SCI_EQUIPMENT_MATCH')?.result, 'fail');
});

test('Training Science: Recovery warning triggers on low sleep + high stress', () => {
  const findings = evaluateProgramAgainstScience(
    { daysPerWeek: 4 },
    { level: 'intermediate', goal: 'hypertrophy', availableDays: 4, sleepHours: 5, stressLevel: 'high' }
  );
  assert.equal(findings.find(f => f.ruleId === 'SCI_RECOVERY_CONSTRAINT')?.result, 'warning');
});

test('Training Science: Megatron contract enforces coach approval and cannot auto-publish', () => {
  const contract = buildMegatronScienceContract(
    { level: 'intermediate', goal: 'hypertrophy', availableDays: 4 },
    { daysPerWeek: 4, usesFst7: true }
  );
  assert.equal(contract.overallStatus, 'READY');
  assert.equal(contract.requiresCoachApproval, true);
  assert.equal(contract.aiCanAutoPublish, false);
});
