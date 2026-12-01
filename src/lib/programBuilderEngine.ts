/**
 * CoachPR Advanced Program Builder Engine
 * ---------------------------------------
 * Supports 3-7 day splits, 12 advanced set structures, deterministic 1RM/TM/RPE/RIR/Volume
 * calculations, template lifecycle, and coach-approval-gated versioning.
 */

export type SetStructureType =
  | 'Straight Sets'
  | 'Supersets'
  | 'Antagonist Supersets'
  | 'Same-Muscle Supersets'
  | 'Pre-Exhaustion'
  | 'Compound + Isolation'
  | 'Tri-Sets'
  | 'Giant Sets'
  | 'Drop Sets'
  | 'Rest-Pause'
  | 'Myoreps'
  | 'FST-7';

export type ProgramStatus = 'draft' | 'approved' | 'archived';

export interface ExercisePrescription {
  id: string;
  exerciseName: string;
  muscleGroup: string;
  setStructure: SetStructureType;
  sets: number;
  reps: string;
  loadKg?: number;
  percentage1RM?: number;
  tempo?: string;
  restSeconds: number;
  rpe?: number;
  rir?: number;
  progressionNote?: string;
}

export interface TrainingDay {
  dayNumber: number;
  label: string;
  isRecoveryDay: boolean;
  exercises: ExercisePrescription[];
}

export interface ProgramTemplate {
  id: string;
  coachId: string;
  name: string;
  splitDays: 3 | 4 | 5 | 6 | 7;
  status: ProgramStatus;
  version: number;
  assignedAthleteId?: string;
  days: TrainingDay[];
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
}

export const SPLIT_TEMPLATES: Record<3 | 4 | 5 | 6 | 7, string[]> = {
  3: ['Day 1: Full Body A', 'Day 2: Full Body B', 'Day 3: Full Body C'],
  4: ['Day 1: Upper A', 'Day 2: Lower A', 'Day 3: Upper B', 'Day 4: Lower B'],
  5: ['Day 1: Push', 'Day 2: Pull', 'Day 3: Legs', 'Day 4: Upper', 'Day 5: Lower'],
  6: ['Day 1: Push A', 'Day 2: Pull A', 'Day 3: Legs A', 'Day 4: Push B', 'Day 5: Pull B', 'Day 6: Legs B'],
  7: ['Day 1: Push', 'Day 2: Pull', 'Day 3: Legs', 'Day 4: Active Recovery', 'Day 5: Upper', 'Day 6: Lower', 'Day 7: Rest / Mobility'],
};

/**
 * Epley Estimated 1RM (explicitly NOT a tested maximum)
 */
export function calculateEstimated1RM(weightKg: number, reps: number): {
  estimated1RM: number;
  isTestedMax: false;
  formula: 'Epley';
} {
  if (weightKg <= 0 || reps <= 0) {
    return { estimated1RM: 0, isTestedMax: false, formula: 'Epley' };
  }
  const raw = reps === 1 ? weightKg : weightKg * (1 + reps / 30);
  return {
    estimated1RM: Number(raw.toFixed(1)),
    isTestedMax: false,
    formula: 'Epley',
  };
}

export function calculateTrainingMax(estimated1RM: number, factor = 0.9): number {
  if (estimated1RM <= 0) return 0;
  return Number((estimated1RM * factor).toFixed(1));
}

export function calculatePercentageLoad(trainingMax: number, targetPercent: number): number {
  if (trainingMax <= 0 || targetPercent <= 0) return 0;
  return Number(((trainingMax * targetPercent) / 100).toFixed(1));
}

export function calculateWeeklyVolume(days: TrainingDay[]): Record<string, number> {
  const volume: Record<string, number> = {};
  for (const day of days) {
    if (day.isRecoveryDay) continue;
    for (const ex of day.exercises) {
      volume[ex.muscleGroup] = (volume[ex.muscleGroup] || 0) + ex.sets;
    }
  }
  return volume;
}

export function createProgramDraft(
  coachId: string,
  name: string,
  splitDays: 3 | 4 | 5 | 6 | 7
): ProgramTemplate {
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

export function duplicateTemplate(template: ProgramTemplate, newName?: string): ProgramTemplate {
  const now = new Date().toISOString();
  return {
    ...template,
    id: `prog-${Date.now()}`,
    name: newName || `${template.name} (Copy)`,
    status: 'draft',
    version: 1,
    assignedAthleteId: undefined,
    approvedAt: undefined,
    createdAt: now,
    updatedAt: now,
  };
}

export function assignProgramToAthlete(template: ProgramTemplate, athleteId: string): ProgramTemplate {
  return {
    ...template,
    assignedAthleteId: athleteId,
    status: 'draft', // Always remains draft until explicit coach approval
    approvedAt: undefined,
    updatedAt: new Date().toISOString(),
  };
}

export function approveProgramByCoach(template: ProgramTemplate): ProgramTemplate {
  const now = new Date().toISOString();
  return {
    ...template,
    status: 'approved',
    approvedAt: now,
    updatedAt: now,
  };
}
