import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { 
  ClientAssessment, 
  computeAssessmentReviewFlags, 
  synthesizeAssessmentForMegatron 
} from '@/lib/assessmentEngine';
import { logAudit } from '@/lib/audit';

// In-memory mock store for local development/testing without real Supabase connection
const inMemoryAssessments: Record<string, ClientAssessment[]> = {};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get('clientId');
    const coachId = searchParams.get('coachId');
    const assessmentId = searchParams.get('id');
    const history = searchParams.get('history') === 'true';

    if (!clientId && !coachId && !assessmentId) {
      return NextResponse.json({ error: 'Missing required query parameters' }, { status: 400 });
    }

    // 1. Supabase Query if configured
    if (isSupabaseConfigured() && supabase) {
      try {
        let query = supabase.from('client_assessments').select('*');
        if (assessmentId) {
          query = query.eq('id', assessmentId);
        } else if (clientId) {
          query = query.eq('client_id', clientId);
        } else if (coachId) {
          query = query.eq('coach_id', coachId);
        }

        if (!history) {
          query = query.order('version', { ascending: false }).limit(1);
        } else {
          query = query.order('version', { ascending: false });
        }

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          const results = data.map((item: any) => ({
            ...item,
            review_flags: computeAssessmentReviewFlags(item)
          }));
          return NextResponse.json({
            success: true,
            assessments: results,
            latest: results[0],
            megatronSummary: synthesizeAssessmentForMegatron(results[0])
          });
        }
      } catch (dbErr) {
        console.warn('DB assessment fetch notice:', dbErr);
      }
    }

    // 2. In-memory / Mock Fallback
    const targetKey = clientId || coachId || 'default-client';
    const clientList = inMemoryAssessments[targetKey] || [];

    if (clientList.length === 0) {
      // Return a default initial draft representation
      const defaultAssessment: ClientAssessment = {
        id: `asmt-${Date.now()}`,
        client_id: clientId || 'client-1',
        coach_id: coachId || 'coach-1',
        version: 1,
        status: 'draft',
        personal_profile: {
          fullName: 'عمر حسن السيد',
          phone: '01012345678',
          gender: 'male',
          age: 27
        },
        goals: {
          primaryGoal: 'hypertrophy',
          secondaryGoals: ['fat_loss', 'strength'],
          targetTimelineWeeks: 12
        },
        training_experience: {
          yearsLifting: 3,
          level: 'intermediate',
          currentSquat1RM: 140,
          currentBench1RM: 110,
          currentDeadlift1RM: 180
        },
        body_measurements: {
          heightCm: 181,
          weightKg: 87.2,
          targetWeightKg: 82.0,
          waistCm: 84,
          chestCm: 106,
          armsCm: 39,
          estimatedBodyFatPercent: 16.5
        },
        progress_photos: [],
        injuries_limitations: {
          hasInjuries: true,
          injuries: [{
            area: 'knee',
            description: 'خشونة خفيفة في صابونة الركبة اليمنى',
            isCurrent: true,
            medicalClearance: true,
            avoidMovements: ['Barbell Deep Squat at 1RM', 'Lunges on toes']
          }],
          movementLimitations: ['Deep knee flexion under heavy axial loading']
        },
        health_info: {
          allergies: ['Lactose intolerance'],
          chronicConditions: []
        },
        lifestyle_recovery: {
          sleepHoursPerNight: 7,
          stressLevel: 'moderate',
          dailyActivityLevel: 'moderately_active'
        },
        nutrition_context: {
          dietType: 'high_protein',
          mealsPerDay: 4,
          currentCaloriesEstimate: 2600
        },
        availability: {
          daysPerWeek: 4,
          preferredDays: ['sunday', 'tuesday', 'thursday', 'friday']
        },
        session_duration_minutes: 75,
        equipment_access: {
          facilityType: 'commercial_gym'
        },
        exercise_preferences: {
          favoriteExercises: ['Incline DB Press', 'Lat Pulldown', 'Romanian Deadlift'],
          dislikedExercises: ['Barbell Overhead Press']
        },
        consent_granted: true,
        consent_timestamp: new Date().toISOString(),
        consent_version: 'v1.0',
        review_status: 'pending',
        review_flags: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      defaultAssessment.review_flags = computeAssessmentReviewFlags(defaultAssessment);
      return NextResponse.json({
        success: true,
        assessments: [defaultAssessment],
        latest: defaultAssessment,
        megatronSummary: synthesizeAssessmentForMegatron(defaultAssessment)
      });
    }

    return NextResponse.json({
      success: true,
      assessments: clientList,
      latest: clientList[0],
      megatronSummary: synthesizeAssessmentForMegatron(clientList[0])
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      clientId, 
      coachId, 
      action, // 'autosave' | 'submit' | 'coach_review'
      assessmentData,
      coachNotes,
      reviewStatus
    } = body;

    if (!clientId) {
      return NextResponse.json({ error: 'Client ID is mandatory' }, { status: 400 });
    }

    // 1. Handle coach review action
    if (action === 'coach_review') {
      const updatedReviewStatus = reviewStatus || 'approved';
      // In-memory update
      const targetKey = clientId;
      if (inMemoryAssessments[targetKey] && inMemoryAssessments[targetKey].length > 0) {
        inMemoryAssessments[targetKey][0].review_status = updatedReviewStatus;
        inMemoryAssessments[targetKey][0].coach_notes = coachNotes;
        inMemoryAssessments[targetKey][0].coach_reviewed_at = new Date().toISOString();
        inMemoryAssessments[targetKey][0].status = 'reviewed';
      }

      await logAudit({
        action: 'assessment.coach_reviewed',
        resourceType: 'client',
        resourceId: clientId,
        metadata: { reviewStatus: updatedReviewStatus, coachNotes }
      });

      return NextResponse.json({
        success: true,
        message: 'تم تسجيل مراجعة الكوتش بنجاح',
        reviewStatus: updatedReviewStatus
      });
    }

    // 2. Autosave or Submission from Athlete
    const targetKey = clientId;
    const existingHistory = inMemoryAssessments[targetKey] || [];
    const latestVersion = existingHistory.length > 0 ? existingHistory[0].version : 0;
    
    // If it's a submission and current is draft, or creating a reassessment:
    const isNewVersion = action === 'submit' && existingHistory.length > 0 && existingHistory[0].status === 'reviewed';
    const nextVersion = isNewVersion ? latestVersion + 1 : (latestVersion || 1);

    const assessmentRecord: ClientAssessment = {
      id: `asmt-${Date.now()}`,
      client_id: clientId,
      coach_id: coachId || 'coach-1',
      version: nextVersion,
      status: action === 'submit' ? 'submitted' : 'draft',
      personal_profile: assessmentData.personal_profile || {},
      goals: assessmentData.goals || {},
      training_experience: assessmentData.training_experience || {},
      body_measurements: assessmentData.body_measurements || {},
      progress_photos: assessmentData.progress_photos || [],
      injuries_limitations: assessmentData.injuries_limitations || { hasInjuries: false, injuries: [] },
      health_info: assessmentData.health_info || {},
      lifestyle_recovery: assessmentData.lifestyle_recovery || {},
      nutrition_context: assessmentData.nutrition_context || {},
      availability: assessmentData.availability || {},
      session_duration_minutes: assessmentData.session_duration_minutes || 60,
      equipment_access: assessmentData.equipment_access || {},
      exercise_preferences: assessmentData.exercise_preferences || {},
      consent_granted: assessmentData.consent_granted ?? false,
      consent_timestamp: assessmentData.consent_granted ? new Date().toISOString() : undefined,
      consent_version: 'v1.0',
      review_status: 'pending',
      review_flags: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Auto-compute flags
    assessmentRecord.review_flags = computeAssessmentReviewFlags(assessmentRecord);

    // Save to memory
    if (existingHistory.length === 0 || isNewVersion) {
      inMemoryAssessments[targetKey] = [assessmentRecord, ...existingHistory];
    } else {
      // Update the current draft
      inMemoryAssessments[targetKey][0] = assessmentRecord;
    }

    // Log audit
    await logAudit({
      action: action === 'submit' ? 'assessment.submitted' : 'assessment.autosaved',
      resourceType: 'client',
      resourceId: assessmentRecord.id,
      metadata: { clientId, version: assessmentRecord.version, flagsCount: assessmentRecord.review_flags.length }
    });

    return NextResponse.json({
      success: true,
      action,
      assessment: assessmentRecord,
      megatronSummary: synthesizeAssessmentForMegatron(assessmentRecord)
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
