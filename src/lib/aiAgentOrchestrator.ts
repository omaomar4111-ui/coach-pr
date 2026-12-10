/**
 * CoachPR Universal AI Agent Orchestrator
 * ---------------------------------------
 * Semi-autonomous agent for Coaches & Athletes with strict safety guardrails:
 * - Auto-executes in READY state
 * - Stops & requires explicit Coach approval on injuries / STOP_AND_REVIEW
 * - Provides Athlete Workout Companion (Progressive Overload + Exercise Swap)
 */

export type AgentActionType =
  | 'build_program'
  | 'adjust_program'
  | 'send_followup'
  | 'suggest_overload'
  | 'swap_exercise';

export interface AgentDecision {
  action: AgentActionType;
  executionMode: 'auto_executed' | 'requires_coach_approval';
  safetyStatus: 'READY' | 'NEEDS_ADJUSTMENT' | 'STOP_AND_REVIEW';
  reason: string;
  payload: Record<string, any>;
}

/**
 * Evaluates whether a Coach AI action can auto-execute or must stop for Coach approval.
 */
export function evaluateCoachAgentAction(input: {
  action: AgentActionType;
  safetyStatus: 'READY' | 'NEEDS_ADJUSTMENT' | 'STOP_AND_REVIEW';
  hasActiveInjury?: boolean;
  payload: Record<string, any>;
}): AgentDecision {
  if (input.hasActiveInjury || input.safetyStatus === 'STOP_AND_REVIEW') {
    return {
      action: input.action,
      executionMode: 'requires_coach_approval',
      safetyStatus: 'STOP_AND_REVIEW',
      reason: 'تم إيقاف التنفيذ التلقائي لوجود إصابة نشطة أو تحذير أمان (STOP_AND_REVIEW)؛ يلزم اعتماد المدرب.',
      payload: input.payload,
    };
  }

  if (input.safetyStatus === 'READY') {
    return {
      action: input.action,
      executionMode: 'auto_executed',
      safetyStatus: 'READY',
      reason: 'الحالة آمنة (READY)؛ تم تنفيذ الإجراء شبه التلقائي بنجاح.',
      payload: input.payload,
    };
  }

  return {
    action: input.action,
    executionMode: 'requires_coach_approval',
    safetyStatus: 'NEEDS_ADJUSTMENT',
    reason: 'توجد ملاحظات تدريبية تتطلب مراجعة واعتماد المدرب قبل النشر.',
    payload: input.payload,
  };
}

/**
 * Athlete Workout Companion: Progressive Overload suggestion
 */
export function suggestNextSetOverload(input: {
  lastWeightKg: number;
  lastReps: number;
  targetRepRangeTop: number;
  lastRir?: number;
}): { suggestedWeightKg: number; suggestedReps: number; rationale: string } {
  const rir = input.lastRir ?? 2;
  if (input.lastReps >= input.targetRepRangeTop && rir >= 2) {
    const nextWeight = Number((input.lastWeightKg + 2.5).toFixed(1));
    return {
      suggestedWeightKg: nextWeight,
      suggestedReps: Math.max(6, input.targetRepRangeTop - 2),
      rationale: `وصلت للحد الأعلى للتكرارات (${input.lastReps}) مع RIR ${rir}؛ يُقترح زيادة الوزن +2.5 كجم.`,
    };
  }
  return {
    suggestedWeightKg: input.lastWeightKg,
    suggestedReps: input.lastReps + 1,
    rationale: `حافظ على الوزن (${input.lastWeightKg} كجم) واستهدف +1 تكرار إضافي.`,
  };
}

/**
 * Athlete Workout Companion: Safe Exercise Swap when equipment is busy
 */
export function suggestExerciseSwap(exerciseName: string): {
  original: string;
  alternatives: string[];
} {
  const swaps: Record<string, string[]> = {
    'Barbell Bench Press': ['Dumbbell Bench Press', 'Chest Press Machine'],
    'Barbell Back Squat': ['Hack Squat', 'Leg Press Machine'],
    'Wide Lat Pulldown': ['Assisted Pull-Up', 'Single-Arm Cable Pulldown'],
  };
  return {
    original: exerciseName,
    alternatives: swaps[exerciseName] || ['Dumbbell Equivalent', 'Cable / Machine Equivalent'],
  };
}
