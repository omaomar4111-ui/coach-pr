/**
 * CoachPR Deterministic Training Science Engine (ESM Runtime for Node tests)
 */

export const NASM_OPT_RULES = {
  1: { id: 'NASM_OPT_P1', version: '1.0.0', methodology: 'NASM_OPT', evidenceStatus: 'verified_methodology', sourceReferences: ['NASM CPT 7th Ed. — OPT Model Phase 1'] },
  2: { id: 'NASM_OPT_P2', version: '1.0.0', methodology: 'NASM_OPT', evidenceStatus: 'verified_methodology', sourceReferences: ['NASM CPT 7th Ed. — OPT Model Phase 2'] },
  3: { id: 'NASM_OPT_P3', version: '1.0.0', methodology: 'NASM_OPT', evidenceStatus: 'verified_methodology', sourceReferences: ['NASM CPT 7th Ed. — OPT Model Phase 3'] },
  4: { id: 'NASM_OPT_P4', version: '1.0.0', methodology: 'NASM_OPT', evidenceStatus: 'verified_methodology', sourceReferences: ['NASM CPT 7th Ed. — OPT Model Phase 4'] },
  5: { id: 'NASM_OPT_P5', version: '1.0.0', methodology: 'NASM_OPT', evidenceStatus: 'verified_methodology', sourceReferences: ['NASM CPT 7th Ed. — OPT Model Phase 5'] },
};

export const FST7_RULE = {
  id: 'FST7_FINISHER_V1',
  version: '1.0.0',
  methodology: 'FST_7',
  evidenceStatus: 'verified_methodology',
  sourceReferences: ['Hany Rambod — FST-7 Training System'],
};

export function selectNasmOptPhase(input) {
  if (input.hasActiveInjury || input.goal === 'rehab_posture' || input.level === 'beginner') {
    return { phase: 1, rule: NASM_OPT_RULES[1], reason: 'Phase 1 Stabilization Endurance prioritized.' };
  }
  if (input.coachPreferredPhase && NASM_OPT_RULES[input.coachPreferredPhase]) {
    if (input.coachPreferredPhase === 5 && input.level !== 'advanced') {
      return { phase: 3, rule: NASM_OPT_RULES[3], reason: 'Phase 5 requires advanced foundation; downgraded to Phase 3.' };
    }
    return { phase: input.coachPreferredPhase, rule: NASM_OPT_RULES[input.coachPreferredPhase], reason: `Coach-selected Phase ${input.coachPreferredPhase}.` };
  }
  if (input.goal === 'strength') return { phase: 4, rule: NASM_OPT_RULES[4], reason: 'Strength goal.' };
  if (input.goal === 'power' && input.level === 'advanced') return { phase: 5, rule: NASM_OPT_RULES[5], reason: 'Power goal.' };
  if (input.goal === 'fat_loss' || input.goal === 'endurance') return { phase: 2, rule: NASM_OPT_RULES[2], reason: 'Fat loss / endurance goal.' };
  return { phase: 3, rule: NASM_OPT_RULES[3], reason: 'Hypertrophy goal.' };
}

export function evaluateProgramAgainstScience(program, assessment) {
  const findings = [];
  if (!assessment.level || !assessment.goal) {
    findings.push({
      ruleId: 'SCI_INPUT_COMPLETENESS',
      result: 'insufficient_data',
      severity: 'warning',
      confidence: 'insufficient_data',
      sourceReference: 'CoachPR Assessment Gate',
    });
    return findings;
  }
  if (program.daysPerWeek && assessment.availableDays && program.daysPerWeek > assessment.availableDays) {
    findings.push({
      ruleId: 'SCI_FREQ_ALIGNMENT',
      result: 'fail',
      severity: 'critical',
      confidence: 'high',
      sourceReference: 'CoachPR Adherence & Frequency Rule',
    });
  } else if (program.daysPerWeek && assessment.availableDays) {
    findings.push({
      ruleId: 'SCI_FREQ_ALIGNMENT',
      result: 'pass',
      severity: 'info',
      confidence: 'high',
      sourceReference: 'CoachPR Adherence & Frequency Rule',
    });
  }
  if (program.usesFst7) {
    if (assessment.level === 'beginner' || assessment.hasActiveInjury) {
      findings.push({
        ruleId: FST7_RULE.id,
        result: 'fail',
        severity: 'critical',
        confidence: 'high',
        sourceReference: FST7_RULE.sourceReferences[0],
      });
    } else {
      findings.push({
        ruleId: FST7_RULE.id,
        result: 'pass',
        severity: 'info',
        confidence: 'high',
        sourceReference: FST7_RULE.sourceReferences[0],
      });
    }
  }
  if (assessment.facilityType === 'dumbbells_only' && program.requiredEquipment?.includes('barbell')) {
    findings.push({
      ruleId: 'SCI_EQUIPMENT_MATCH',
      result: 'fail',
      severity: 'critical',
      confidence: 'high',
      sourceReference: 'CoachPR Exercise Substitution Rule',
    });
  }
  if (assessment.sleepHours !== undefined && assessment.sleepHours < 6 && assessment.stressLevel === 'high') {
    findings.push({
      ruleId: 'SCI_RECOVERY_CONSTRAINT',
      result: 'warning',
      severity: 'warning',
      confidence: 'high',
      sourceReference: 'CoachPR Evidence Synthesis (Schoenfeld et al. volume guidelines)',
    });
  }
  return findings;
}

export function buildMegatronScienceContract(assessment, program) {
  const findings = evaluateProgramAgainstScience(program, assessment);
  const hasCritical = findings.some(f => f.result === 'fail' || f.severity === 'critical');
  const hasWarning = findings.some(f => f.result === 'warning' || f.result === 'insufficient_data');
  return {
    contractVersion: '1.0.0',
    overallStatus: hasCritical ? 'STOP_AND_REVIEW' : hasWarning ? 'NEEDS_ADJUSTMENT' : 'READY',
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
