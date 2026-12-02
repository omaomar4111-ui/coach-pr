import { strict as assert } from 'assert';
import { test } from 'node:test';
import { computeAssessmentReviewFlags, synthesizeAssessmentForMegatron } from '../src/lib/assessmentEngineRuntime.js';
import { buildMegatronScienceContract } from '../src/lib/trainingScienceEngineRuntime.js';
import {
  createProgramDraft,
  assignProgramToAthlete,
  approveProgramByCoach,
  calculateEstimated1RM,
  calculateWeeklyVolume,
} from '../src/lib/programBuilderEngineRuntime.js';

test('E2E Coaching Loop: Assessment -> Builder -> Science -> Megatron -> Approval -> Athlete', () => {
  // 1. Athlete Assessment
  const assessment = {
    id: 'asmt-e2e-1',
    client_id: 'athlete-e2e-1',
    coach_id: 'coach-e2e-1',
    version: 1,
    status: 'submitted',
    personal_profile: { fullName: 'كريم طارق', phone: '01000000001', gender: 'male', age: 26 },
    goals: { primaryGoal: 'hypertrophy' },
    training_experience: { yearsLifting: 2, level: 'intermediate' },
    body_measurements: { heightCm: 178, weightKg: 78 },
    injuries_limitations: { hasInjuries: false, injuries: [] },
    lifestyle_recovery: { sleepHoursPerNight: 7.5, stressLevel: 'moderate' },
    availability: { daysPerWeek: 4, preferredDays: ['sun', 'tue', 'thu', 'sat'] },
    session_duration_minutes: 60,
    equipment_access: { facilityType: 'commercial_gym' },
    consent_granted: true,
  };

  const flags = computeAssessmentReviewFlags(assessment);
  assert.equal(flags.length, 0);
  const megatronSummary = synthesizeAssessmentForMegatron(assessment);
  assert.equal(megatronSummary.reviewCategory, 'READY');

  // 2. Program Builder Draft
  const draft = createProgramDraft('coach-e2e-1', 'Hypertrophy Upper/Lower', 4);
  draft.days[0].exercises.push({
    id: 'ex-1',
    exerciseName: 'Barbell Bench Press',
    muscleGroup: 'Chest',
    setStructure: 'Straight Sets',
    sets: 4,
    reps: '8-10',
    restSeconds: 90,
  });

  const est1RM = calculateEstimated1RM(80, 8);
  assert.equal(est1RM.isTestedMax, false);
  const weeklyVol = calculateWeeklyVolume(draft.days);
  assert.equal(weeklyVol.Chest, 4);

  // 3. Megatron Science Contract Review
  const contract = buildMegatronScienceContract(
    {
      goal: assessment.goals.primaryGoal,
      level: assessment.training_experience.level,
      availableDays: assessment.availability.daysPerWeek,
      facilityType: assessment.equipment_access.facilityType,
      hasActiveInjury: assessment.injuries_limitations.hasInjuries,
      sleepHours: assessment.lifestyle_recovery.sleepHoursPerNight,
      stressLevel: assessment.lifestyle_recovery.stressLevel,
    },
    { daysPerWeek: draft.splitDays, usesFst7: false, weeklySetsPerMuscle: weeklyVol }
  );
  assert.equal(contract.overallStatus, 'READY');
  assert.equal(contract.requiresCoachApproval, true);
  assert.equal(contract.aiCanAutoPublish, false);

  // 4. Coach Approval & Assignment
  const assignedDraft = assignProgramToAthlete(draft, assessment.client_id);
  assert.equal(assignedDraft.status, 'draft');
  const published = approveProgramByCoach(assignedDraft);
  assert.equal(published.status, 'approved');
  assert.equal(published.assignedAthleteId, 'athlete-e2e-1');
  assert.ok(published.approvedAt);
});
