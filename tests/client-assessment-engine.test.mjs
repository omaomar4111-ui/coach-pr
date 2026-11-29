import { strict as assert } from 'assert';
import { test } from 'node:test';
import { 
  computeAssessmentReviewFlags, 
  synthesizeAssessmentForMegatron 
} from '../src/lib/assessmentEngineRuntime.js';

const mockBaseAssessment = {
  id: 'asmt-test-01',
  client_id: 'client-123',
  coach_id: 'coach-999',
  version: 1,
  status: 'draft',
  personal_profile: {
    fullName: 'أحمد محمود',
    phone: '01011112222',
    gender: 'male',
    age: 25
  },
  goals: {
    primaryGoal: 'hypertrophy',
    secondaryGoals: ['strength']
  },
  training_experience: {
    yearsLifting: 1,
    level: 'intermediate'
  },
  body_measurements: {
    heightCm: 180,
    weightKg: 80
  },
  progress_photos: [],
  injuries_limitations: {
    hasInjuries: false,
    injuries: []
  },
  health_info: {},
  lifestyle_recovery: {
    sleepHoursPerNight: 7,
    stressLevel: 'moderate',
    dailyActivityLevel: 'moderately_active'
  },
  nutrition_context: {
    dietType: 'balanced',
    mealsPerDay: 3
  },
  availability: {
    daysPerWeek: 4,
    preferredDays: ['sun', 'tue', 'thu', 'sat']
  },
  session_duration_minutes: 60,
  equipment_access: {
    facilityType: 'commercial_gym'
  },
  exercise_preferences: {},
  consent_granted: true,
  consent_version: 'v1.0',
  review_status: 'pending',
  review_flags: [],
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
};

test('Assessment Engine: Correctly flags undeclared clearance on active injury as critical', () => {
  const assessmentWithInjury = {
    ...mockBaseAssessment,
    injuries_limitations: {
      hasInjuries: true,
      injuries: [{
        area: 'lower_back',
        description: 'انزلاق غضروفي قطني L4-L5',
        isCurrent: true,
        medicalClearance: false // Critical!
      }]
    }
  };

  const flags = computeAssessmentReviewFlags(assessmentWithInjury);
  const critical = flags.find(f => f.code === 'INJURY_NO_CLEARANCE');
  assert.ok(critical, 'Must flag missing medical clearance as critical');
  assert.equal(critical?.severity, 'critical');

  const summary = synthesizeAssessmentForMegatron(assessmentWithInjury);
  assert.equal(summary.reviewCategory, 'STOP_AND_REVIEW');
});

test('Assessment Engine: Low sleep and high stress trigger recovery warning', () => {
  const assessmentStressed = {
    ...mockBaseAssessment,
    lifestyle_recovery: {
      sleepHoursPerNight: 4.5,
      stressLevel: 'high',
      dailyActivityLevel: 'sedentary'
    }
  };

  const flags = computeAssessmentReviewFlags(assessmentStressed);
  const warning = flags.find(f => f.code === 'HIGH_STRESS_LOW_RECOVERY');
  assert.ok(warning, 'Must trigger recovery warning');
  assert.equal(warning?.severity, 'warning');

  const summary = synthesizeAssessmentForMegatron(assessmentStressed);
  assert.equal(summary.reviewCategory, 'NEEDS_ADJUSTMENT');
});

test('Assessment Engine: Clean assessment with consent classifies as READY', () => {
  const flags = computeAssessmentReviewFlags(mockBaseAssessment);
  assert.equal(flags.length, 0);

  const summary = synthesizeAssessmentForMegatron(mockBaseAssessment);
  assert.equal(summary.reviewCategory, 'READY');
  assert.equal(summary.athleteConfirmedFacts.name, 'أحمد محمود');
  assert.equal(summary.calculatedMetrics.bmi, 24.7);
});

test('Assessment Engine: Missing consent blocks approval', () => {
  const noConsent = { ...mockBaseAssessment, consent_granted: false };
  const flags = computeAssessmentReviewFlags(noConsent);
  const consentFlag = flags.find(f => f.code === 'CONSENT_MISSING');
  assert.ok(consentFlag);
  assert.equal(consentFlag?.severity, 'critical');
});
