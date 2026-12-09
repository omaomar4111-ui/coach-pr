/**
 * Client Assessment Domain Utilities (ESM runtime)
 */

export function computeAssessmentReviewFlags(assessment) {
  const flags = [];

  // 1. Injury safety check
  if (assessment.injuries_limitations?.hasInjuries) {
    const activeInjuries = assessment.injuries_limitations.injuries?.filter(i => i.isCurrent) || [];
    if (activeInjuries.length > 0) {
      const hasUncheckedClearance = activeInjuries.some(i => !i.medicalClearance);
      flags.push({
        severity: hasUncheckedClearance ? 'critical' : 'warning',
        section: 'injuries_limitations',
        code: hasUncheckedClearance ? 'INJURY_NO_CLEARANCE' : 'ACTIVE_INJURY_DECLARED',
        message: hasUncheckedClearance 
          ? 'تم تسجيل إصابة نشطة دون إقرار إذن طبي. يتطلب مراجعة الكوتش وتعديل الحركات الحرة.'
          : 'يوجد إقرار بإصابة نشطة. تأكد من تفعيل قواعد الأمان والتمارين البديلة.'
      });
    }
  }

  // 2. High stress & low sleep warning
  const recovery = assessment.lifestyle_recovery;
  if (recovery && recovery.sleepHoursPerNight < 6 && recovery.stressLevel === 'high') {
    flags.push({
      severity: 'warning',
      section: 'lifestyle_recovery',
      code: 'HIGH_STRESS_LOW_RECOVERY',
      message: 'الاستشفاء منخفض (أقل من 6 ساعات نوم وإجهاد عالي). يُنصح بضبط الحجم التدريبي وتفادي الوصول للفشل التام في كل المجموعات.'
    });
  }

  // 3. High training frequency for beginner
  const experience = assessment.training_experience;
  const availability = assessment.availability;
  if (experience?.level === 'beginner' && (availability?.daysPerWeek || 0) > 4) {
    flags.push({
      severity: 'low',
      section: 'availability',
      code: 'BEGINNER_HIGH_FREQUENCY',
      message: 'الرياضي مبتدئ ويرغب في التدريب لأكثر من 4 أيام. يُفضل البدء بنظام Full-Body أو Upper/Lower 3-4 أيام للالتزام.'
    });
  }

  // 4. Missing consent
  if (!assessment.consent_granted) {
    flags.push({
      severity: 'critical',
      section: 'consent',
      code: 'CONSENT_MISSING',
      message: 'لم يتم اعتماد إقرار وموافقة المتدرب بعد.'
    });
  }

  return flags;
}

export function synthesizeAssessmentForMegatron(assessment) {
  const flags = computeAssessmentReviewFlags(assessment);
  const criticalFlags = flags.filter(f => f.severity === 'critical');
  const reviewCategory = criticalFlags.length > 0 
    ? 'STOP_AND_REVIEW' 
    : flags.length > 0 
      ? 'NEEDS_ADJUSTMENT' 
      : 'READY';

  return {
    assessmentId: assessment.id,
    version: assessment.version,
    status: assessment.status,
    reviewCategory,
    athleteConfirmedFacts: {
      name: assessment.personal_profile?.fullName,
      gender: assessment.personal_profile?.gender,
      age: assessment.personal_profile?.age,
      primaryGoal: assessment.goals?.primaryGoal,
      experienceLevel: assessment.training_experience?.level,
      yearsLifting: assessment.training_experience?.yearsLifting,
      daysAvailable: assessment.availability?.daysPerWeek,
      preferredDurationMinutes: assessment.session_duration_minutes,
      equipmentFacility: assessment.equipment_access?.facilityType,
      activeInjuries: assessment.injuries_limitations?.injuries?.filter(i => i.isCurrent) || []
    },
    calculatedMetrics: {
      bmi: (assessment.body_measurements?.weightKg && assessment.body_measurements?.heightCm)
        ? Number((assessment.body_measurements.weightKg / Math.pow(assessment.body_measurements.heightCm / 100, 2)).toFixed(1))
        : null,
      flagsCount: flags.length,
      criticalFlagsCount: criticalFlags.length
    },
    safetyFlags: flags,
    consentVerified: assessment.consent_granted
  };
}
