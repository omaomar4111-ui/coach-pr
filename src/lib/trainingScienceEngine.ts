/**
 * CoachPR Deterministic Training Science Engine (P4)
 * --------------------------------------------------
 * Typed, versioned, source-attributed rules for:
 * - NASM OPT Model (Phases 1-5)
 * - FST-7 (Fascia Stretch Training)
 * - Supporting Training Science (Volume, Frequency, RPE/RIR, Deloading, Recovery, Substitution)
 * - Deterministic Program Evaluation & Megatron AI Integration Contract
 */

export type AthleteLevel = 'beginner' | 'intermediate' | 'advanced';
export type TrainingGoal = 'hypertrophy' | 'fat_loss' | 'strength' | 'endurance' | 'power' | 'rehab_posture';
export type EvidenceStatus = 'verified_methodology' | 'coachpr_recommendation' | 'insufficient_evidence';
export type FindingResult = 'pass' | 'warning' | 'fail' | 'insufficient_data';
export type FindingSeverity = 'info' | 'low' | 'warning' | 'critical';

export interface ScienceRule {
  id: string;
  version: string;
  methodology: 'NASM_OPT' | 'FST_7' | 'GENERAL_SCIENCE';
  objective: string;
  applicableAthleteLevels: AthleteLevel[];
  selectionCriteria: string[];
  trainingVariables: {
    sets?: string;
    reps?: string;
    intensity?: string;
    tempo?: string;
    restSeconds?: string;
    rpeRange?: string;
    rirRange?: string;
  };
  exerciseSelectionLogic: string;
  progressionCriteria: string;
  recoveryConsiderations: string;
  limitations: string[];
  sourceReferences: string[];
  evidenceStatus: EvidenceStatus;
  lastReviewedDate: string;
}

export interface ScienceFinding {
  ruleId: string;
  inputEvidence: Record<string, any>;
  result: FindingResult;
  explanation: string;
  severity: FindingSeverity;
  recommendation: string;
  confidence: 'high' | 'medium' | 'insufficient_data';
  sourceReference: string;
}

export const NASM_OPT_RULES: Record<number, ScienceRule> = {
  1: {
    id: 'NASM_OPT_P1',
    version: '1.0.0',
    methodology: 'NASM_OPT',
    objective: 'Stabilization Endurance: neuromuscular efficiency, joint stability, core endurance.',
    applicableAthleteLevels: ['beginner', 'intermediate', 'advanced'],
    selectionCriteria: ['beginner_onboarding', 'rehab_posture', 'movement_compensation_detected'],
    trainingVariables: {
      sets: '1-3',
      reps: '12-20',
      intensity: '50-70% 1RM',
      tempo: '4-2-1',
      restSeconds: '0-90',
    },
    exerciseSelectionLogic: 'Proprioceptively enriched, controlled instability progressions.',
    progressionCriteria: 'Increase proprioceptive challenge before external load.',
    recoveryConsiderations: 'Low-to-moderate CNS demand; 48h between same-pattern sessions.',
    limitations: ['Not optimal for maximal strength or peak hypertrophy alone.'],
    sourceReferences: ['NASM CPT 7th Ed. — OPT Model Phase 1'],
    evidenceStatus: 'verified_methodology',
    lastReviewedDate: '2026-11-30',
  },
  2: {
    id: 'NASM_OPT_P2',
    version: '1.0.0',
    methodology: 'NASM_OPT',
    objective: 'Strength Endurance: prime mover strength + joint stabilization via supersets.',
    applicableAthleteLevels: ['beginner', 'intermediate', 'advanced'],
    selectionCriteria: ['fat_loss', 'endurance', 'post_phase_1_progression'],
    trainingVariables: {
      sets: '2-4',
      reps: '8-12',
      intensity: '70-80% 1RM',
      tempo: '2-0-2 (strength) / 4-2-1 (stabilization)',
      restSeconds: '0-60',
    },
    exerciseSelectionLogic: 'Biomechanical superset: 1 compound strength + 1 stabilization exercise.',
    progressionCriteria: 'Increase load on strength lift while maintaining stabilization form.',
    recoveryConsiderations: 'Moderate metabolic demand; monitor form breakdown in superset.',
    limitations: ['Requires baseline joint stability from Phase 1.'],
    sourceReferences: ['NASM CPT 7th Ed. — OPT Model Phase 2'],
    evidenceStatus: 'verified_methodology',
    lastReviewedDate: '2026-11-30',
  },
  3: {
    id: 'NASM_OPT_P3',
    version: '1.0.0',
    methodology: 'NASM_OPT',
    objective: 'Muscular Development (Hypertrophy): maximal muscle cross-sectional growth.',
    applicableAthleteLevels: ['intermediate', 'advanced'],
    selectionCriteria: ['hypertrophy', 'bodybuilding_split'],
    trainingVariables: {
      sets: '3-5',
      reps: '6-12',
      intensity: '75-85% 1RM',
      tempo: '2-0-2',
      restSeconds: '60-120',
      rirRange: '1-3',
    },
    exerciseSelectionLogic: 'High-volume compound + targeted isolation per muscle group.',
    progressionCriteria: 'Double progression: hit top of rep range with target RIR before adding load.',
    recoveryConsiderations: 'High local muscular fatigue; 48-72h per muscle group.',
    limitations: ['High volume requires adequate sleep and protein intake.'],
    sourceReferences: ['NASM CPT 7th Ed. — OPT Model Phase 3'],
    evidenceStatus: 'verified_methodology',
    lastReviewedDate: '2026-11-30',
  },
  4: {
    id: 'NASM_OPT_P4',
    version: '1.0.0',
    methodology: 'NASM_OPT',
    objective: 'Maximal Strength: peak force production and motor unit recruitment.',
    applicableAthleteLevels: ['intermediate', 'advanced'],
    selectionCriteria: ['strength', 'powerlifting_block'],
    trainingVariables: {
      sets: '4-6',
      reps: '1-5',
      intensity: '85-100% 1RM',
      tempo: 'X-0-X (controlled eccentric, maximal intent concentric)',
      restSeconds: '180-300',
      rpeRange: '8-9.5',
    },
    exerciseSelectionLogic: 'Primary barbell/compound lifts.',
    progressionCriteria: 'Linear or wave-loaded percentage/RPE progression.',
    recoveryConsiderations: 'High CNS fatigue; requires deload every 4-6 weeks.',
    limitations: ['Contraindicated for beginners or un-cleared orthopedic injuries.'],
    sourceReferences: ['NASM CPT 7th Ed. — OPT Model Phase 4'],
    evidenceStatus: 'verified_methodology',
    lastReviewedDate: '2026-11-30',
  },
  5: {
    id: 'NASM_OPT_P5',
    version: '1.0.0',
    methodology: 'NASM_OPT',
    objective: 'Power: rate of force development (RFD) via contrast/complex training.',
    applicableAthleteLevels: ['advanced'],
    selectionCriteria: ['power', 'athletic_performance'],
    trainingVariables: {
      sets: '3-5',
      reps: '1-5 (strength) + 8-10 (power)',
      intensity: '85-100% 1RM (strength) / 30-45% 1RM or BW (power)',
      tempo: 'X-0-X (explosive)',
      restSeconds: '180-300',
    },
    exerciseSelectionLogic: 'Superset heavy strength lift with explosive ballistic/plyometric movement.',
    progressionCriteria: 'Increase velocity/height/distance before adding external load.',
    recoveryConsiderations: 'Very high CNS demand; stop set if velocity drops.',
    limitations: ['Strictly requires prior Phase 1-4 foundation; not for beginners.'],
    sourceReferences: ['NASM CPT 7th Ed. — OPT Model Phase 5'],
    evidenceStatus: 'verified_methodology',
    lastReviewedDate: '2026-11-30',
  },
};

export const FST7_RULE: ScienceRule = {
  id: 'FST7_FINISHER_V1',
  version: '1.0.0',
  methodology: 'FST_7',
  objective: 'Fascia Stretch Training: localized hyperemia and metabolic stress via 7-set isolation finisher.',
  applicableAthleteLevels: ['intermediate', 'advanced'],
  selectionCriteria: ['hypertrophy', 'lagging_muscle_group', 'coach_enabled'],
  trainingVariables: {
    sets: '7 (finisher only)',
    reps: '8-12',
    intensity: '60-75% 1RM (moderate load)',
    restSeconds: '30-45',
    rirRange: '1-2',
  },
  exerciseSelectionLogic: 'Single-joint isolation or machine exercise at the end of a muscle-group session; NOT a generic superset.',
  progressionCriteria: 'Maintain strict 30-45s rest across all 7 sets before increasing load.',
  recoveryConsiderations: 'High metabolic & fascial stress; requires hydration and 72h recovery for target muscle.',
  limitations: [
    'Do NOT apply automatically to every program or every muscle in the same week.',
    'Not suitable for beginners or active joint/tendon injuries in the target area.',
  ],
  sourceReferences: ['Hany Rambod — FST-7 Training System'],
  evidenceStatus: 'verified_methodology',
  lastReviewedDate: '2026-11-30',
};

export const SUPPORTING_SCIENCE_RULES: Record<string, ScienceRule> = {
  VOLUME_HYPERTROPHY: {
    id: 'SCI_VOL_HYPERTROPHY',
    version: '1.0.0',
    methodology: 'GENERAL_SCIENCE',
    objective: 'Weekly working sets per muscle group for hypertrophy.',
    applicableAthleteLevels: ['beginner', 'intermediate', 'advanced'],
    selectionCriteria: ['hypertrophy'],
    trainingVariables: { sets: '10-20 sets/muscle/week' },
    exerciseSelectionLogic: 'Distribute across 2+ sessions per week when >10 sets.',
    progressionCriteria: 'Add 1-2 sets/week if recovery and performance are stable.',
    recoveryConsiderations: 'Exceeding 20+ sets/muscle/week increases junk volume risk.',
    limitations: ['Individual MRV varies with sleep, stress, and caloric deficit.'],
    sourceReferences: ['CoachPR Evidence Synthesis (Schoenfeld et al. volume guidelines)'],
    evidenceStatus: 'coachpr_recommendation',
    lastReviewedDate: '2026-11-30',
  },
  DELOAD_PROTOCOL: {
    id: 'SCI_DELOAD_V1',
    version: '1.0.0',
    methodology: 'GENERAL_SCIENCE',
    objective: 'Scheduled fatigue dissipation every 4-6 weeks of hard training.',
    applicableAthleteLevels: ['intermediate', 'advanced'],
    selectionCriteria: ['fatigue_accumulation', 'mesocycle_end'],
    trainingVariables: { sets: '50% of normal volume', intensity: '60-70% 1RM', rirRange: '4-5' },
    exerciseSelectionLogic: 'Keep movement patterns, reduce sets and proximity to failure.',
    progressionCriteria: 'Resume normal volume once readiness and bar speed recover.',
    recoveryConsiderations: 'Prevents overreaching and connective tissue overload.',
    limitations: ['Beginners rarely need planned deloads if volume is low.'],
    sourceReferences: ['CoachPR Periodization Guidelines'],
    evidenceStatus: 'coachpr_recommendation',
    lastReviewedDate: '2026-11-30',
  },
};

/**
 * Deterministic NASM OPT Phase selector
 */
export function selectNasmOptPhase(input: {
  goal?: TrainingGoal;
  level?: AthleteLevel;
  hasActiveInjury?: boolean;
  coachPreferredPhase?: number;
}): { phase: number; rule: ScienceRule; reason: string } {
  if (input.hasActiveInjury || input.goal === 'rehab_posture' || input.level === 'beginner') {
    return {
      phase: 1,
      rule: NASM_OPT_RULES[1],
      reason: input.hasActiveInjury
        ? 'Active injury/limitation declared — Phase 1 Stabilization Endurance prioritized for joint safety.'
        : 'Beginner or posture/rehab goal — Phase 1 Stabilization Endurance recommended.',
    };
  }

  if (input.coachPreferredPhase && NASM_OPT_RULES[input.coachPreferredPhase]) {
    if (input.coachPreferredPhase === 5 && input.level !== 'advanced') {
      return {
        phase: 3,
        rule: NASM_OPT_RULES[3],
        reason: 'Phase 5 Power requires advanced foundation; downgraded to Phase 3 Muscular Development.',
      };
    }
    return {
      phase: input.coachPreferredPhase,
      rule: NASM_OPT_RULES[input.coachPreferredPhase],
      reason: `Coach-selected NASM OPT Phase ${input.coachPreferredPhase}.`,
    };
  }

  if (input.goal === 'strength') {
    return { phase: 4, rule: NASM_OPT_RULES[4], reason: 'Strength goal with non-beginner experience.' };
  }
  if (input.goal === 'power' && input.level === 'advanced') {
    return { phase: 5, rule: NASM_OPT_RULES[5], reason: 'Power goal with advanced experience.' };
  }
  if (input.goal === 'fat_loss' || input.goal === 'endurance') {
    return { phase: 2, rule: NASM_OPT_RULES[2], reason: 'Fat loss / endurance goal suited for Phase 2 Strength Endurance.' };
  }

  return { phase: 3, rule: NASM_OPT_RULES[3], reason: 'Hypertrophy goal with intermediate/advanced experience.' };
}

/**
 * Deterministic Program Evaluation against Assessment & Science Rules
 */
export function evaluateProgramAgainstScience(
  program: {
    daysPerWeek?: number;
    methodology?: string;
    usesFst7?: boolean;
    weeklySetsPerMuscle?: Record<string, number>;
    requiredEquipment?: string[];
  },
  assessment: {
    goal?: TrainingGoal;
    level?: AthleteLevel;
    availableDays?: number;
    facilityType?: string;
    hasActiveInjury?: boolean;
    sleepHours?: number;
    stressLevel?: 'low' | 'moderate' | 'high';
  }
): ScienceFinding[] {
  const findings: ScienceFinding[] = [];

  // 1. Missing required assessment inputs
  if (!assessment.level || !assessment.goal) {
    findings.push({
      ruleId: 'SCI_INPUT_COMPLETENESS',
      inputEvidence: { level: assessment.level, goal: assessment.goal },
      result: 'insufficient_data',
      explanation: 'Missing athlete experience level or primary goal; cannot validate intensity/volume prescriptions.',
      severity: 'warning',
      recommendation: 'Complete athlete assessment before finalizing program.',
      confidence: 'insufficient_data',
      sourceReference: 'CoachPR Assessment Gate',
    });
    return findings;
  }

  // 2. Schedule / Frequency alignment
  if (program.daysPerWeek && assessment.availableDays && program.daysPerWeek > assessment.availableDays) {
    findings.push({
      ruleId: 'SCI_FREQ_ALIGNMENT',
      inputEvidence: { programDays: program.daysPerWeek, availableDays: assessment.availableDays },
      result: 'fail',
      explanation: `Program schedules ${program.daysPerWeek} days/week, exceeding athlete availability (${assessment.availableDays} days/week).`,
      severity: 'critical',
      recommendation: `Adjust split to ${assessment.availableDays} days/week or confirm schedule change with athlete.`,
      confidence: 'high',
      sourceReference: 'CoachPR Adherence & Frequency Rule',
    });
  } else if (program.daysPerWeek && assessment.availableDays) {
    findings.push({
      ruleId: 'SCI_FREQ_ALIGNMENT',
      inputEvidence: { programDays: program.daysPerWeek, availableDays: assessment.availableDays },
      result: 'pass',
      explanation: 'Program frequency matches athlete weekly availability.',
      severity: 'info',
      recommendation: 'No schedule adjustment needed.',
      confidence: 'high',
      sourceReference: 'CoachPR Adherence & Frequency Rule',
    });
  }

  // 3. FST-7 Applicability check
  if (program.usesFst7) {
    if (assessment.level === 'beginner' || assessment.hasActiveInjury) {
      findings.push({
        ruleId: FST7_RULE.id,
        inputEvidence: { usesFst7: true, level: assessment.level, hasActiveInjury: assessment.hasActiveInjury },
        result: 'fail',
        explanation: 'FST-7 7-set metabolic finisher is contraindicated for beginners or athletes with active injuries.',
        severity: 'critical',
        recommendation: 'Replace FST-7 finisher with standard 2-3 controlled sets.',
        confidence: 'high',
        sourceReference: FST7_RULE.sourceReferences[0],
      });
    } else {
      findings.push({
        ruleId: FST7_RULE.id,
        inputEvidence: { usesFst7: true, level: assessment.level },
        result: 'pass',
        explanation: 'FST-7 finisher is applicable for intermediate/advanced hypertrophy athlete.',
        severity: 'info',
        recommendation: 'Enforce 30-45s rest and single-joint isolation selection.',
        confidence: 'high',
        sourceReference: FST7_RULE.sourceReferences[0],
      });
    }
  }

  // 4. Equipment compatibility
  if (assessment.facilityType === 'dumbbells_only' && program.requiredEquipment?.includes('barbell')) {
    findings.push({
      ruleId: 'SCI_EQUIPMENT_MATCH',
      inputEvidence: { facilityType: assessment.facilityType, requiredEquipment: program.requiredEquipment },
      result: 'fail',
      explanation: 'Program requires barbell equipment, but athlete only has dumbbells.',
      severity: 'critical',
      recommendation: 'Substitute barbell movements with dumbbell equivalents.',
      confidence: 'high',
      sourceReference: 'CoachPR Exercise Substitution Rule',
    });
  }

  // 5. Recovery & Volume check
  if (assessment.sleepHours !== undefined && assessment.sleepHours < 6 && assessment.stressLevel === 'high') {
    findings.push({
      ruleId: 'SCI_RECOVERY_CONSTRAINT',
      inputEvidence: { sleepHours: assessment.sleepHours, stressLevel: assessment.stressLevel },
      result: 'warning',
      explanation: 'Low sleep (<6h) combined with high stress reduces Maximum Recoverable Volume (MRV).',
      severity: 'warning',
      recommendation: 'Cap weekly sets at 10-12 per muscle and keep RIR >= 2.',
      confidence: 'high',
      sourceReference: SUPPORTING_SCIENCE_RULES.VOLUME_HYPERTROPHY.sourceReferences[0],
    });
  }

  return findings;
}

/**
 * Megatron AI Integration Contract
 */
export function buildMegatronScienceContract(
  assessment: Parameters<typeof evaluateProgramAgainstScience>[1],
  program: Parameters<typeof evaluateProgramAgainstScience>[0]
) {
  const findings = evaluateProgramAgainstScience(program, assessment);
  const hasCritical = findings.some(f => f.result === 'fail' || f.severity === 'critical');
  const hasWarning = findings.some(f => f.result === 'warning' || f.result === 'insufficient_data');

  const overallStatus = hasCritical
    ? 'STOP_AND_REVIEW'
    : hasWarning
      ? 'NEEDS_ADJUSTMENT'
      : 'READY';

  return {
    contractVersion: '1.0.0',
    overallStatus,
    requiresCoachApproval: true,
    aiCanAutoPublish: false,
    findings,
    selectedNasmPhase: selectNasmOptPhase({
      goal: assessment.goal,
      level: assessment.level,
      hasActiveInjury: assessment.hasActiveInjury,
    }),
  };
}
