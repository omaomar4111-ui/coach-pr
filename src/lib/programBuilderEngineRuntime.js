/**
 * CoachPR Advanced Program Builder Engine (ESM Runtime for Node tests)
 */

export const SPLIT_TEMPLATES = {
  3: ['Day 1: Full Body A', 'Day 2: Full Body B', 'Day 3: Full Body C'],
  4: ['Day 1: Upper A', 'Day 2: Lower A', 'Day 3: Upper B', 'Day 4: Lower B'],
  5: ['Day 1: Push', 'Day 2: Pull', 'Day 3: Legs', 'Day 4: Upper', 'Day 5: Lower'],
  6: ['Day 1: Push A', 'Day 2: Pull A', 'Day 3: Legs A', 'Day 4: Push B', 'Day 5: Pull B', 'Day 6: Legs B'],
  7: ['Day 1: Push', 'Day 2: Pull', 'Day 3: Legs', 'Day 4: Active Recovery', 'Day 5: Upper', 'Day 6: Lower', 'Day 7: Rest / Mobility'],
};

export function calculateEstimated1RM(weightKg, reps) {
  if (weightKg <= 0 || reps <= 0) return { estimated1RM: 0, isTestedMax: false, formula: 'Epley' };
  const raw = reps === 1 ? weightKg : weightKg * (1 + reps / 30);
  return { estimated1RM: Number(raw.toFixed(1)), isTestedMax: false, formula: 'Epley' };
}

export function calculateTrainingMax(estimated1RM, factor = 0.9) {
  if (estimated1RM <= 0) return 0;
  return Number((estimated1RM * factor).toFixed(1));
}

export function calculatePercentageLoad(trainingMax, targetPercent) {
  if (trainingMax <= 0 || targetPercent <= 0) return 0;
  return Number(((trainingMax * targetPercent) / 100).toFixed(1));
}

export function calculateWeeklyVolume(days) {
  const volume = {};
  for (const day of days) {
    if (day.isRecoveryDay) continue;
    for (const ex of day.exercises) {
      volume[ex.muscleGroup] = (volume[ex.muscleGroup] || 0) + ex.sets;
    }
  }
  return volume;
}

export function createProgramDraft(coachId, name, splitDays) {
  const labels = SPLIT_TEMPLATES[splitDays];
  const now = new Date().toISOString();
  return {
    id: `prog-${Date.now()}`,
    coachId,
    name,
    splitDays,
    status: 'draft',
    version: 1,
    days: labels.map((label, idx) => ({
      dayNumber: idx + 1,
      label,
      isRecoveryDay: label.toLowerCase().includes('recovery') || label.toLowerCase().includes('rest'),
      exercises: [],
    })),
    createdAt: now,
    updatedAt: now,
  };
}

export function assignProgramToAthlete(template, athleteId) {
  return {
    ...template,
    assignedAthleteId: athleteId,
    status: 'draft',
    approvedAt: undefined,
    updatedAt: new Date().toISOString(),
  };
}

export function approveProgramByCoach(template) {
  const now = new Date().toISOString();
  return {
    ...template,
    status: 'approved',
    approvedAt: now,
    updatedAt: now,
  };
}
