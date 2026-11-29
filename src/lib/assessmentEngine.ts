/**
 * Client Assessment Domain Types & Utilities
 * Multi-tenant, versioned, consent-governed schema
 */

export type AssessmentStatus = 'draft' | 'submitted' | 'reviewed' | 'archived';
export type ReviewStatus = 'pending' | 'approved' | 'changes_requested';

export interface PersonalProfileData {
  fullName: string;
  phone: string;
  email?: string;
  gender: 'male' | 'female';
  age: number;
  occupation?: string;
}

export interface GoalData {
  primaryGoal: 'hypertrophy' | 'fat_loss' | 'strength' | 'endurance' | 'rehab_posture';
  secondaryGoals?: string[];
  targetTimelineWeeks?: number;
  specificEvent?: string;
}

export interface TrainingExperienceData {
  yearsLifting: number;
  level: 'beginner' | 'intermediate' | 'advanced';
  previousPrograms?: string[];
  currentSquat1RM?: number;
  currentBench1RM?: number;
  currentDeadlift1RM?: number;
}

export interface BodyMeasurementsData {
  heightCm: number;
  weightKg: number;
  targetWeightKg?: number;
  waistCm?: number;
  chestCm?: number;
  armsCm?: number;
  thighsCm?: number;
  estimatedBodyFatPercent?: number;
}

export interface ProgressPhotoItem {
  id: string;
  storagePath: string;
  angle: 'front' | 'side' | 'back';
  takenAt: string;
  consentGranted: boolean;
}

export interface InjuryLimitationData {
  hasInjuries: boolean;
  injuries: Array<{
    area: 'knee' | 'shoulder' | 'lower_back' | 'neck' | 'hip' | 'elbow' | 'wrist' | 'ankle' | 'other';
    description: string;
    isCurrent: boolean;
    medicalClearance: boolean;
    avoidMovements?: string[];
  }>;
  movementLimitations?: string[];
}

export interface HealthInfoData {
  chronicConditions?: string[];
  allergies?: string[];
  medications?: string[];
  cardiovascularClearance?: boolean;
  notes?: string;
}

export interface LifestyleRecoveryData {
  sleepHoursPerNight: number;
  stressLevel: 'low' | 'moderate' | 'high';
  dailyActivityLevel: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active';
  hydrationLitersPerDay?: number;
}

export interface NutritionContextData {
  dietType: 'balanced' | 'high_protein' | 'keto' | 'fasting' | 'vegetarian' | 'other';
  currentCaloriesEstimate?: number;
  mealsPerDay: number;
  supplements?: string[];
  dietaryRestrictions?: string[];
}

export interface AvailabilityData {
  daysPerWeek: number;
  preferredDays: string[];
  preferredTimeOfDay?: 'morning' | 'afternoon' | 'evening';
}

export interface EquipmentAccessData {
  facilityType: 'commercial_gym' | 'home_gym' | 'dumbbells_only' | 'bodyweight_calisthenics';
  availableMachines?: string[];
  specialtyBars?: boolean;
}

export interface ExercisePreferencesData {
  favoriteExercises?: string[];
  dislikedExercises?: string[];
  preferredCardio?: string[];
}

export interface ReviewFlag {
  severity: 'low' | 'warning' | 'critical';
  section: string;
  code: string;
  message: string;
}

export interface ClientAssessment {
  id: string;
  client_id: string;
  coach_id: string;
  version: number;
  status: AssessmentStatus;
  
  personal_profile: PersonalProfileData;
  goals: GoalData;
  training_experience: TrainingExperienceData;
  body_measurements: BodyMeasurementsData;
  progress_photos: ProgressPhotoItem[];
  injuries_limitations: InjuryLimitationData;
  health_info: HealthInfoData;
  lifestyle_recovery: LifestyleRecoveryData;
  nutrition_context: NutritionContextData;
  availability: AvailabilityData;
  session_duration_minutes: number;
  equipment_access: EquipmentAccessData;
  exercise_preferences: ExercisePreferencesData;

  consent_granted: boolean;
  consent_timestamp?: string;
  consent_version: string;

  review_status: ReviewStatus;
  coach_notes?: string;
  coach_reviewed_at?: string;
  review_flags: ReviewFlag[];

  created_at: string;
  updated_at: string;
}

/**
 * Calculates review flags automatically based on safety rules
 */
export function computeAssessmentReviewFlags(assessment: Partial<ClientAssessment>): ReviewFlag[] {
  const flags: ReviewFlag[] = [];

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

/**
 * Synthesizes a structured summary suitable for Megatron AI and Coach review
 */
export function synthesizeAssessmentForMegatron(assessment: ClientAssessment) {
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
