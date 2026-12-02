import { strict as assert } from 'assert';
import { test } from 'node:test';
import {
  SPLIT_TEMPLATES,
  calculateEstimated1RM,
  calculateTrainingMax,
  calculatePercentageLoad,
  calculateWeeklyVolume,
  createProgramDraft,
  assignProgramToAthlete,
  approveProgramByCoach,
} from '../src/lib/programBuilderEngineRuntime.js';

test('Program Builder: Supports 3-to-7 day splits with recovery days on 7-day split', () => {
  for (const days of [3, 4, 5, 6, 7]) {
    const draft = createProgramDraft('coach-1', `Split ${days}`, days);
    assert.equal(draft.days.length, days);
    assert.equal(draft.status, 'draft');
    assert.equal(SPLIT_TEMPLATES[days].length, days);
  }
  const sevenDay = createProgramDraft('coach-1', '7 Day', 7);
  const recoveryDays = sevenDay.days.filter(d => d.isRecoveryDay);
  assert.equal(recoveryDays.length, 2);
});

test('Program Builder: Estimated 1RM is never presented as a tested maximum', () => {
  const res = calculateEstimated1RM(100, 5);
  assert.equal(res.estimated1RM, 116.7);
  assert.equal(res.isTestedMax, false);
  assert.equal(res.formula, 'Epley');
  const tm = calculateTrainingMax(res.estimated1RM, 0.9);
  assert.equal(tm, 105);
  assert.equal(calculatePercentageLoad(tm, 80), 84);
});

test('Program Builder: Weekly volume excludes recovery days', () => {
  const vol = calculateWeeklyVolume([
    { dayNumber: 1, isRecoveryDay: false, exercises: [{ muscleGroup: 'Chest', sets: 4 }, { muscleGroup: 'Triceps', sets: 3 }] },
    { dayNumber: 2, isRecoveryDay: true, exercises: [{ muscleGroup: 'Chest', sets: 10 }] },
    { dayNumber: 3, isRecoveryDay: false, exercises: [{ muscleGroup: 'Chest', sets: 5 }] },
  ]);
  assert.equal(vol.Chest, 9);
  assert.equal(vol.Triceps, 3);
});

test('Program Builder: Assigned plans remain drafts until explicit coach approval', () => {
  const draft = createProgramDraft('coach-1', 'Hypertrophy Block', 4);
  const assigned = assignProgramToAthlete(draft, 'athlete-1');
  assert.equal(assigned.status, 'draft');
  assert.equal(assigned.assignedAthleteId, 'athlete-1');
  const approved = approveProgramByCoach(assigned);
  assert.equal(approved.status, 'approved');
  assert.ok(approved.approvedAt);
});
